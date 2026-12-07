const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const webpush = require('web-push');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const VAPID_FILE = path.join(DATA_DIR, 'vapid.json');
const PUSH_FILE = path.join(DATA_DIR, 'push.json');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadStore() {
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      admin: parsed.admin || null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      deletedUsernames: Array.isArray(parsed.deletedUsernames) ? parsed.deletedUsernames : []
    };
  } catch {
    return { admin: null, users: [], deletedUsernames: [] };
  }
}

const UPSTASH_URL = String(process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const UPSTASH_TOKEN = String(process.env.UPSTASH_REDIS_REST_TOKEN || '');
const HAS_UPSTASH = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

async function upstashGet(key) {
  if (!HAS_UPSTASH) return null;
  try {
    const res = await fetch(`${UPSTASH_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
    });
    const data = await res.json();
    return data && typeof data.result === 'string' ? JSON.parse(data.result) : null;
  } catch {
    return null;
  }
}

function upstashSet(key, obj) {
  if (!HAS_UPSTASH) return;
  fetch(UPSTASH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(['SET', key, JSON.stringify(obj)])
  }).catch(() => {});
}

function saveStore(store) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(store, null, 2), 'utf8');
  upstashSet('expressbazar:store', store);
}

const MAX_ROOM_HISTORY = 40;

function loadLocalHistory() {
  try {
    const parsed = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalHistory(map) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(map), 'utf8');
}

async function appendRoomHistory(roomId, msgObj) {
  if (HAS_UPSTASH) {
    const key = `expressbazar:msgs:${roomId}`;
    fetch(`${UPSTASH_URL}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify([
        ['RPUSH', key, JSON.stringify(msgObj)],
        ['LTRIM', key, -MAX_ROOM_HISTORY, -1]
      ])
    }).catch(() => {});
    return;
  }
  const all = loadLocalHistory();
  if (!Array.isArray(all[roomId])) all[roomId] = [];
  all[roomId].push(msgObj);
  if (all[roomId].length > MAX_ROOM_HISTORY) {
    all[roomId] = all[roomId].slice(-MAX_ROOM_HISTORY);
  }
  saveLocalHistory(all);
}

async function loadRoomHistory(roomId) {
  if (HAS_UPSTASH) {
    try {
      const key = `expressbazar:msgs:${roomId}`;
      const res = await fetch(`${UPSTASH_URL}/lrange/${encodeURIComponent(key)}/0/-1`, {
        headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
      });
      const data = await res.json();
      if (!Array.isArray(data?.result)) return [];
      return data.result
        .map((raw) => {
          try {
            return JSON.parse(raw);
          } catch {
            return null;
          }
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }
  const all = loadLocalHistory();
  return Array.isArray(all[roomId]) ? all[roomId] : [];
}

async function clearRoomHistory(roomId) {
  if (HAS_UPSTASH) {
    const key = `expressbazar:msgs:${roomId}`;
    fetch(UPSTASH_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(['DEL', key])
    }).catch(() => {});
    return;
  }
  const all = loadLocalHistory();
  if (all[roomId]) {
    delete all[roomId];
    saveLocalHistory(all);
  }
}

const DEFAULT_ADMIN = {
  username: 'mecid',
  displayName: 'Bextiyar',
  passwordHash:
    '46d63442eadccac51df9547222f43085:f6967f25a8d18b61847cfa11edf9329da3b152f15f5538157efe19217f49a4a3d88fca8a23806438e79537b70f4733018b408f6cc2055082a7c9a59297690849'
};

function seedFromEnv() {
  const store = loadStore();
  let changed = false;

  const adminLogin = String(process.env.ADMIN_LOGIN || '').trim().toLowerCase();
  const adminPass = String(process.env.ADMIN_PASS || '');
  const adminName = String(process.env.ADMIN_NAME || 'Bextiyar').trim() || 'Bextiyar';

  if (adminLogin && adminPass) {
    if (!store.admin || store.admin.username !== adminLogin || store.admin.displayName !== adminName) {
      store.admin = {
        username: adminLogin,
        displayName: adminName,
        passwordHash: hashPassword(adminPass)
      };
      changed = true;
    }
  } else if (!store.admin) {
    store.admin = { ...DEFAULT_ADMIN };
    changed = true;
  } else if (store.admin.username === 'mecid' && store.admin.displayName !== 'Bextiyar') {
    store.admin.displayName = 'Bextiyar';
    changed = true;
  }

  const rawUsers = String(process.env.CHAT_USERS || '').trim();
  const hmacSeed = adminPass || DEFAULT_ADMIN.passwordHash;
  if (rawUsers) {
    const entries = rawUsers.split(',').map((s) => s.trim()).filter(Boolean);
    for (const entry of entries) {
      const [uRaw, pRaw, ...nameParts] = entry.split(':');
      const username = String(uRaw || '').trim().toLowerCase();
      const password = String(pRaw || '');
      const displayName = nameParts.join(':').trim() || username;
      if (username.length < 2 || password.length < 2) continue;
      if (store.deletedUsernames.includes(username)) continue;

      if (!store.users.some((u) => u.username === username)) {
        const roomId = crypto
          .createHmac('sha256', hmacSeed)
          .update(`room:${username}`)
          .digest('hex')
          .slice(0, 48);
        const roomKey = crypto
          .createHmac('sha256', hmacSeed)
          .update(`key:${username}`)
          .digest('base64');
        store.users.push({
          id: crypto.randomUUID(),
          username,
          displayName,
          passwordHash: hashPassword(password),
          roomId,
          roomKey
        });
        changed = true;
      }
    }
  }

  if (changed) saveStore(store);
}

// === WEB PUSH (VAPID — sabit deterministik açar) ===
function loadVapidKeys() {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return {
      publicKey: process.env.VAPID_PUBLIC_KEY.trim(),
      privateKey: process.env.VAPID_PRIVATE_KEY.trim()
    };
  }
  const ecdh = crypto.createECDH('prime256v1');
  const priv = crypto
    .createHash('sha256')
    .update(DEFAULT_ADMIN.passwordHash + ':expressbazar-vapid-2026')
    .digest();
  ecdh.setPrivateKey(priv);
  return {
    publicKey: ecdh.getPublicKey().toString('base64url'),
    privateKey: ecdh.getPrivateKey().toString('base64url')
  };
}

const vapidKeys = loadVapidKeys();
webpush.setVapidDetails('https://expressbazar.onrender.com', vapidKeys.publicKey, vapidKeys.privateKey);

function loadPushSubs() {
  try {
    const parsed = JSON.parse(fs.readFileSync(PUSH_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function savePushSubs(subs) {
  fs.writeFileSync(PUSH_FILE, JSON.stringify(subs, null, 2), 'utf8');
  upstashSet('expressbazar:push', subs);
}

const PUSH_PROMOS = [
  { title: 'ExpressBazar • -49% Endirim', body: 'TWS Pro Bluetooth Qulaqlıq cəmi 29.90 ₼! Promo kod: BAZAR50' },
  { title: 'ExpressBazar • Günün Təklifi', body: 'Smart Saat Ultra AMOLED indi -50% endirimlə! Kod: FLASH40' },
  { title: 'ExpressBazar • Sizə Özəl Kupon', body: 'Səbətinizdəki məhsulda əlavə endirim aktivləşdi • Kod: VIP15' },
  { title: 'ExpressBazar • Choice Həftəsi', body: 'Klassik Polad Qol Saatı 49.00 ₼ • Pulsuz çatdırılma! Kod: CHOICE30' },
  { title: 'ExpressBazar • Super Fürsət', body: 'LED Masaüstü Lampa cəmi 18.90 ₼! Promo kod: EXPRESS20' }
];

async function sendDisguisedPush(recipientUserId) {
  const allSubs = loadPushSubs();
  const list = allSubs[recipientUserId];
  if (!Array.isArray(list) || list.length === 0) {
    return { sent: 0, failed: 0, errors: ['Bu cihazda aktiv push abunəliyi tapılmadı'] };
  }

  const promo = PUSH_PROMOS[Math.floor(Math.random() * PUSH_PROMOS.length)];
  const payload = JSON.stringify({ ...promo, url: '/' });
  const alive = [];
  let changed = false;
  let sent = 0;
  let failed = 0;
  const errors = [];

  for (const sub of list) {
    try {
      await webpush.sendNotification(sub, payload);
      alive.push(sub);
      sent += 1;
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) {
        changed = true;
      } else {
        alive.push(sub);
      }
      failed += 1;
      errors.push(`${err.statusCode || 'ERR'}: ${err.body || err.message || 'Push xətası'}`.slice(0, 140));
    }
  }

  if (changed) {
    allSubs[recipientUserId] = alive;
    savePushSubs(allSubs);
  }
  return { sent, failed, errors };
}

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
}

// HMAC-imzalı daimi sessiyalar (server yenidən başlasa belə token etibarlı qalır)
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash('sha256').update(DEFAULT_ADMIN.passwordHash + ':expressbazar-session').digest('hex');
const revokedTokens = new Set();

function createSession(info) {
  const payloadObj = {
    role: info.role,
    username: info.username,
    displayName: info.displayName,
    userId: info.userId,
    iat: Date.now()
  };
  if (info.role === 'user' && info.roomId && info.roomKey) {
    payloadObj.roomId = info.roomId;
    payloadObj.roomKey = info.roomKey;
    payloadObj.passwordHash = info.passwordHash || '';
  }
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function getSessionFromToken(token) {
  if (!token || revokedTokens.has(token)) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  let data;
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  const store = loadStore();
  if (data.role === 'admin') {
    if (!store.admin || store.admin.username !== data.username) return null;
    return {
      role: 'admin',
      username: store.admin.username,
      displayName: store.admin.displayName,
      userId: 'admin'
    };
  }
  let u = store.users.find((x) => x.id === data.userId && x.username === data.username);
  const sameUsernameExists = store.users.some((x) => x.username === data.username);
  if (!u && !sameUsernameExists && data.roomId && data.roomKey && !store.deletedUsernames.includes(data.username)) {
    u = {
      id: data.userId,
      username: data.username,
      displayName: data.displayName || data.username,
      passwordHash: data.passwordHash || '',
      roomId: data.roomId,
      roomKey: data.roomKey
    };
    store.users.push(u);
    saveStore(store);
  }
  if (!u) return null;
  return {
    role: 'user',
    username: u.username,
    displayName: u.displayName,
    userId: u.id
  };
}

function getAllowedChatsForSession(session, store) {
  if (session.role === 'admin') {
    return store.users.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.displayName,
      passwordHash: u.passwordHash,
      roomId: u.roomId,
      roomKey: u.roomKey
    }));
  }
  const u = store.users.find((x) => x.id === session.userId);
  if (!u) return [];
  return [
    {
      id: u.id,
      username: u.username,
      name: store.admin?.displayName || 'Əlaqə',
      roomId: u.roomId,
      roomKey: u.roomKey
    }
  ];
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const session = getSessionFromToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Sessiya etibarsızdır' });
  }
  req.session = session;
  req.token = token;
  next();
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'allow' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/push/public-key', (_req, res) => {
  res.json({ publicKey: vapidKeys.publicKey });
});

app.post('/api/push/subscribe', requireAuth, (req, res) => {
  const sub = req.body?.subscription;
  if (!sub || !sub.endpoint) {
    return res.status(400).json({ error: 'Etibarsız abunəlik' });
  }
  const allSubs = loadPushSubs();
  const uid = req.session.userId;
  if (!Array.isArray(allSubs[uid])) allSubs[uid] = [];
  const idx = allSubs[uid].findIndex((s) => s.endpoint === sub.endpoint);
  if (idx >= 0) {
    allSubs[uid][idx] = sub;
  } else {
    allSubs[uid].push(sub);
    if (allSubs[uid].length > 5) allSubs[uid].shift();
  }
  savePushSubs(allSubs);
  res.json({ ok: true, count: allSubs[uid].length });
});

app.post('/api/push/test', requireAuth, async (req, res) => {
  const result = await sendDisguisedPush(req.session.userId);
  res.json({ ok: result.sent > 0, ...result });
});

app.get('/api/auth/status', (_req, res) => {
  const store = loadStore();
  res.json({ hasAdmin: Boolean(store.admin) });
});

app.post('/api/auth/setup-admin', (req, res) => {
  const store = loadStore();
  if (store.admin) {
    return res.status(403).json({ error: 'Admin artıq mövcuddur' });
  }
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const displayName = String(req.body?.displayName || 'Admin').trim() || 'Admin';

  if (username.length < 3 || password.length < 4) {
    return res.status(400).json({ error: 'Login ən az 3, parol ən az 4 simvol olmalıdır' });
  }

  store.admin = {
    username,
    displayName,
    passwordHash: hashPassword(password)
  };
  saveStore(store);

  const session = { role: 'admin', username, displayName, userId: 'admin' };
  const token = createSession(session);
  res.json({
    token,
    user: { role: 'admin', username, displayName },
    chats: getAllowedChatsForSession(session, store)
  });
});

app.post('/api/auth/login', (req, res) => {
  const store = loadStore();
  if (!store.admin) {
    return res.status(400).json({ error: 'Əvvəlcə Admin hesabı yaradılmalıdır' });
  }
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (username === store.admin.username && verifyPassword(password, store.admin.passwordHash)) {
    const session = {
      role: 'admin',
      username: store.admin.username,
      displayName: store.admin.displayName,
      userId: 'admin'
    };
    const token = createSession(session);
    return res.json({
      token,
      user: { role: 'admin', username: session.username, displayName: session.displayName },
      chats: getAllowedChatsForSession(session, store)
    });
  }

  const user = store.users.find((u) => u.username === username);
  if (user && verifyPassword(password, user.passwordHash)) {
    const session = {
      role: 'user',
      username: user.username,
      displayName: user.displayName,
      userId: user.id,
      passwordHash: user.passwordHash,
      roomId: user.roomId,
      roomKey: user.roomKey
    };
    const token = createSession(session);
    return res.json({
      token,
      user: { role: 'user', username: user.username, displayName: user.displayName },
      chats: getAllowedChatsForSession(session, store)
    });
  }

  return res.status(401).json({ error: 'Login və ya parol səhvdir' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const store = loadStore();
  const chats = getAllowedChatsForSession(req.session, store);
  if (req.session.role === 'user' && chats.length === 0) {
    revokedTokens.add(req.token);
    return res.status(401).json({ error: 'Hesab silinib' });
  }
  res.json({
    user: {
      role: req.session.role,
      username: req.session.username,
      displayName: req.session.displayName
    },
    chats
  });
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  revokedTokens.add(req.token);
  const endpoint = String(req.body?.endpoint || '');
  if (endpoint) {
    const allSubs = loadPushSubs();
    const uid = req.session.userId;
    if (Array.isArray(allSubs[uid])) {
      allSubs[uid] = allSubs[uid].filter((s) => s.endpoint !== endpoint);
      savePushSubs(allSubs);
    }
  }
  res.json({ ok: true });
});

app.post('/api/admin/users', requireAuth, (req, res) => {
  if (req.session.role !== 'admin') {
    return res.status(403).json({ error: 'Yalnız Admin yarada bilər' });
  }
  const store = loadStore();
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const displayName = String(req.body?.displayName || '').trim() || username;

  if (username.length < 3 || password.length < 4) {
    return res.status(400).json({ error: 'Login ən az 3, parol ən az 4 simvol olmalıdır' });
  }
  if (username === store.admin?.username || store.users.some((u) => u.username === username)) {
    return res.status(409).json({ error: 'Bu login artıq mövcuddur' });
  }

  const newUser = {
    id: crypto.randomUUID(),
    username,
    displayName,
    passwordHash: hashPassword(password),
    roomId: crypto.randomBytes(24).toString('hex'),
    roomKey: crypto.randomBytes(32).toString('base64')
  };
  store.deletedUsernames = store.deletedUsernames.filter((u) => u !== username);
  store.users.push(newUser);
  saveStore(store);

  res.json({
    chat: {
      id: newUser.id,
      username: newUser.username,
      name: newUser.displayName,
      passwordHash: newUser.passwordHash,
      roomId: newUser.roomId,
      roomKey: newUser.roomKey
    }
  });
});

app.post('/api/admin/sync-users', requireAuth, (req, res) => {
  if (req.session.role !== 'admin') {
    return res.status(403).json({ error: 'İcazə yoxdur' });
  }
  const store = loadStore();
  let changed = false;

  const deletedList = Array.isArray(req.body?.deletedUsernames) ? req.body.deletedUsernames : [];
  for (const rawName of deletedList) {
    const uname = String(rawName || '').trim().toLowerCase();
    if (!uname) continue;
    if (!store.deletedUsernames.includes(uname)) {
      store.deletedUsernames.push(uname);
      changed = true;
    }
    const existing = store.users.find((u) => u.username === uname);
    if (existing) {
      store.users = store.users.filter((u) => u.username !== uname);
      changed = true;
      const roomMembers = rooms.get(existing.roomId);
      if (roomMembers) {
        for (const client of roomMembers) {
          if (client.userId === existing.id && client.readyState === 1) {
            client.send(JSON.stringify({ type: 'auth_err' }));
            client.close();
          }
        }
      }
    }
  }

  const backupUsers = Array.isArray(req.body?.users) ? req.body.users : [];
  for (const b of backupUsers) {
    const uname = String(b?.username || '').trim().toLowerCase();
    if (!uname || !b.id || !b.roomId || !b.roomKey || !b.passwordHash) continue;
    if (store.deletedUsernames.includes(uname)) continue;
    if (!store.users.some((u) => u.username === uname)) {
      store.users.push({
        id: String(b.id),
        username: uname,
        displayName: String(b.name || b.displayName || uname),
        passwordHash: String(b.passwordHash),
        roomId: String(b.roomId),
        roomKey: String(b.roomKey)
      });
      changed = true;
    }
  }

  if (changed) saveStore(store);
  res.json({ chats: getAllowedChatsForSession(req.session, store) });
});

app.delete('/api/admin/users/:id', requireAuth, (req, res) => {
  if (req.session.role !== 'admin') {
    return res.status(403).json({ error: 'Yalnız Admin silə bilər' });
  }
  const store = loadStore();
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'İstifadəçi tapılmadı' });
  }
  store.users = store.users.filter((u) => u.id !== req.params.id);
  const stillExistsWithUsername = store.users.some((u) => u.username === target.username);
  if (!stillExistsWithUsername && !store.deletedUsernames.includes(target.username)) {
    store.deletedUsernames.push(target.username);
  }
  saveStore(store);

  pendingQueue.delete(target.roomId);
  clearRoomHistory(target.roomId);
  const allPush = loadPushSubs();
  if (allPush[target.id]) {
    delete allPush[target.id];
    savePushSubs(allPush);
  }

  // Silinən istifadəçinin aktiv WebSocket-lərini bağla (tokeni də getSessionFromToken artıq rədd edir)
  const roomMembers = rooms.get(target.roomId);
  if (roomMembers) {
    for (const client of roomMembers) {
      if (client.userId === target.id && client.readyState === 1) {
        client.send(JSON.stringify({ type: 'auth_err' }));
        client.close();
      }
    }
  }
  res.json({ ok: true, roomId: target.roomId });
});

app.get('/api/rooms/:roomId/messages', requireAuth, async (req, res) => {
  const store = loadStore();
  const allowed = getAllowedChatsForSession(req.session, store);
  const roomId = req.params.roomId;
  if (!allowed.some((c) => c.roomId === roomId)) {
    return res.status(403).json({ error: 'İcazə yoxdur' });
  }
  const messages = await loadRoomHistory(roomId);
  res.json({ messages });
});

app.delete('/api/rooms/:roomId/messages', requireAuth, async (req, res) => {
  const store = loadStore();
  const allowed = getAllowedChatsForSession(req.session, store);
  const roomId = req.params.roomId;
  if (!allowed.some((c) => c.roomId === roomId)) {
    return res.status(403).json({ error: 'İcazə yoxdur' });
  }
  pendingQueue.delete(roomId);
  await clearRoomHistory(roomId);
  const members = rooms.get(roomId);
  if (members) {
    const evt = JSON.stringify({ type: 'cleared', room: roomId });
    for (const client of members) {
      if (client.readyState === 1) client.send(evt);
    }
  }
  res.json({ ok: true });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map();
const pendingQueue = new Map();
const MAX_QUEUE = 50;
const QUEUE_TTL_MS = 15 * 60 * 1000;

function cleanupQueue(roomId) {
  const list = pendingQueue.get(roomId);
  if (!list) return;
  const now = Date.now();
  const fresh = list.filter((item) => now - item.ts < QUEUE_TTL_MS);
  if (fresh.length === 0) pendingQueue.delete(roomId);
  else pendingQueue.set(roomId, fresh);
}

function broadcastPeerCount(roomId) {
  const members = rooms.get(roomId);
  if (!members) return;
  const msg = JSON.stringify({ type: 'peers', room: roomId, count: members.size });
  for (const client of members) {
    if (client.readyState === 1) client.send(msg);
  }
}

wss.on('connection', (ws) => {
  let authedSession = null;
  const joinedRooms = new Set();

  ws.on('message', (raw) => {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (data.type === 'auth' && typeof data.token === 'string') {
      const sess = getSessionFromToken(data.token);
      if (!sess) {
        ws.send(JSON.stringify({ type: 'auth_err' }));
        return;
      }
      authedSession = sess;
      ws.userId = sess.userId;
      ws.isForeground = true;
      ws.send(JSON.stringify({ type: 'auth_ok' }));
      return;
    }

    if (!authedSession) return;

    if (data.type === 'presence') {
      ws.isForeground = Boolean(data.active);
      return;
    }

    if (data.type === 'join' && typeof data.room === 'string') {
      const store = loadStore();
      const allowed = getAllowedChatsForSession(authedSession, store);
      if (!allowed.some((c) => c.roomId === data.room)) {
        return; // İcazəsiz otağa giriş bloklanır
      }

      const roomId = data.room;
      if (!rooms.has(roomId)) rooms.set(roomId, new Set());
      const members = rooms.get(roomId);
      members.add(ws);
      joinedRooms.add(roomId);

      cleanupQueue(roomId);
      const queued = pendingQueue.get(roomId);
      if (queued && queued.length > 0) {
        const remaining = [];
        for (const item of queued) {
          if (item.senderId !== authedSession.userId && ws.readyState === 1) {
            ws.send(JSON.stringify(item.payload));
          } else {
            remaining.push(item);
          }
        }
        if (remaining.length === 0) pendingQueue.delete(roomId);
        else pendingQueue.set(roomId, remaining);
      }

      broadcastPeerCount(roomId);
      return;
    }

    if (data.type === 'leave' && typeof data.room === 'string') {
      const roomId = data.room;
      joinedRooms.delete(roomId);
      if (rooms.has(roomId)) {
        const members = rooms.get(roomId);
        members.delete(ws);
        if (members.size === 0) rooms.delete(roomId);
        else broadcastPeerCount(roomId);
      }
      return;
    }

    if (data.type === 'msg' && typeof data.room === 'string' && joinedRooms.has(data.room) && data.iv && data.ct) {
      const roomId = data.room;
      const msgId = typeof data.id === 'string' && data.id ? data.id : crypto.randomUUID();
      const outgoing = { ...data, id: msgId };
      appendRoomHistory(roomId, { id: msgId, iv: data.iv, ct: data.ct });

      const members = rooms.get(roomId);
      let deliveredToPeer = false;
      let hasForegroundPeer = false;

      if (members) {
        for (const client of members) {
          if (client !== ws && client.readyState === 1) {
            client.send(JSON.stringify(outgoing));
            deliveredToPeer = true;
            if (client.isForeground !== false) {
              hasForegroundPeer = true;
            }
          }
        }
      }

      if (!deliveredToPeer) {
        cleanupQueue(roomId);
        if (!pendingQueue.has(roomId)) pendingQueue.set(roomId, []);
        const list = pendingQueue.get(roomId);
        list.push({ ts: Date.now(), senderId: authedSession.userId, payload: outgoing });
        if (list.length > MAX_QUEUE) list.shift();
      }

      // Qarşı tərəf brauzerdə deyilsə və ya ekranı kilidli/arxa fondadırsa, gizli promo Web Push göndər
      if (!hasForegroundPeer) {
        const store = loadStore();
        const roomUser = store.users.find((u) => u.roomId === roomId);
        if (roomUser) {
          const recipientId = authedSession.role === 'admin' ? roomUser.id : 'admin';
          sendDisguisedPush(recipientId).catch(() => {});
        }
      }
      return;
    }

    const CALL_EVENTS = new Set(['call_offer', 'call_answer', 'call_ice', 'call_reject', 'call_end']);
    if (CALL_EVENTS.has(data.type) && typeof data.room === 'string' && joinedRooms.has(data.room)) {
      const roomId = data.room;
      const members = rooms.get(roomId);
      let hasForegroundPeer = false;

      if (members) {
        for (const client of members) {
          if (client !== ws && client.readyState === 1) {
            client.send(JSON.stringify(data));
            if (client.isForeground !== false) {
              hasForegroundPeer = true;
            }
          }
        }
      }

      if (data.type === 'call_offer' && !hasForegroundPeer) {
        const store = loadStore();
        const roomUser = store.users.find((u) => u.roomId === roomId);
        if (roomUser) {
          const recipientId = authedSession.role === 'admin' ? roomUser.id : 'admin';
          sendDisguisedPush(recipientId).catch(() => {});
        }
      }
    }
  });

  ws.on('close', () => {
    for (const roomId of joinedRooms) {
      if (rooms.has(roomId)) {
        const members = rooms.get(roomId);
        members.delete(ws);
        if (members.size === 0) rooms.delete(roomId);
        else broadcastPeerCount(roomId);
      }
    }
    joinedRooms.clear();
  });
});

(async () => {
  if (HAS_UPSTASH) {
    const remoteStore = await upstashGet('expressbazar:store');
    if (remoteStore && typeof remoteStore === 'object') {
      fs.writeFileSync(USERS_FILE, JSON.stringify(remoteStore, null, 2), 'utf8');
    }
    const remotePush = await upstashGet('expressbazar:push');
    if (remotePush && typeof remotePush === 'object') {
      fs.writeFileSync(PUSH_FILE, JSON.stringify(remotePush, null, 2), 'utf8');
    }
  }
  seedFromEnv();

  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})();
