(() => {
  const STORAGE_KEYWORD = 'shop_secret_keyword_v1';
  const STORAGE_SOUND = 'shop_sound_v1';
  const STORAGE_NOTIFY = 'shop_notify_v1';
  const STORAGE_TOKEN = 'calc_session_token_v1';
  const STORAGE_ADMIN_BACKUP = 'calc_admin_backup_v1';
  const STORAGE_ADMIN_DELETED = 'calc_admin_deleted_v1';

  let secretKeyword = (localStorage.getItem(STORAGE_KEYWORD) || 'chat').trim().toLowerCase();
  let soundEnabled = localStorage.getItem(STORAGE_SOUND) === '1';
  let notifyEnabled = localStorage.getItem(STORAGE_NOTIFY) !== '0';
  let authToken = localStorage.getItem(STORAGE_TOKEN) || '';

  // === REAL ŞƏKİLLİ MƏHSUL KATALOQU (20 ÇEŞİD) ===
  const PRODUCTS = [
    { id: 1, title: 'TWS Pro ANC Simsiz Bluetooth Qulaqlıq', cat: 'Elektronika', img: '/images/p1.jpg', price: 29.90, old: 59.00, disc: '-49%', sold: '1.4k+ satılıb', rating: 4.9, choice: true, desc: 'Aktiv səs-küy ləğvi (ANC), 24 saat batareya ömrü və sürətli USB-C şarj qutusu.' },
    { id: 2, title: 'Smart Saat Ultra AMOLED Ekran GPS', cat: 'Saatlar', img: '/images/p5.jpg', price: 44.50, old: 89.00, disc: '-50%', sold: '920+ satılıb', rating: 4.8, choice: true, desc: 'Parlaq AMOLED ekran, zəng və bildiriş dəstəyi, su keçirməyən korpus.' },
    { id: 3, title: 'Mexaniki 65% RGB Oyun Klaviaturası', cat: 'Elektronika', img: '/images/p2.jpg', price: 54.00, old: 95.00, disc: '-43%', sold: '410+ satılıb', rating: 4.9, choice: false, desc: 'Kompakt 65% dizayn, 16 milyon RGB işıqlandırma, səssiz qırmızı switch-lər.' },
    { id: 4, title: 'LED Masaüstü Sensorlu Oxu Lampası', cat: 'Ev', img: '/images/p9.jpg', price: 18.90, old: 34.00, disc: '-44%', sold: '2.1k+ satılıb', rating: 4.7, choice: true, desc: '3 işıq temperaturu rejimi, göz qoruyucu LED və qatlanan alüminium gövdə.' },
    { id: 5, title: 'Su Keçirməyən Noutbuk Bel Çantası 15.6"', cat: 'Aksesuar', img: '/images/p7.jpg', price: 36.00, old: 65.00, disc: '-45%', sold: '780+ satılıb', rating: 4.8, choice: true, desc: '15.6 düymə qədər noutbuk bölməsi, xarici USB portu və zərbəyə davamlı parça.' },
    { id: 6, title: 'Erqonomik Simsiz Ofis və Oyun Siçanı', cat: 'Elektronika', img: '/images/p3.jpg', price: 22.50, old: 42.00, disc: '-46%', sold: '1.1k+ satılıb', rating: 4.8, choice: false, desc: 'İkili Bluetooth + 2.4GHz bağlantı, səssiz klik və metal diyircək.' },
    { id: 7, title: 'Klassik Polad Kvars Qol Saatı Mavi Siferblat', cat: 'Saatlar', img: '/images/p6.jpg', price: 49.00, old: 98.00, disc: '-50%', sold: '540+ satılıb', rating: 4.9, choice: true, desc: 'Paslanmayan polad kəmər, cızılmayan mineral şüşə və 5ATM suya davamlılıq.' },
    { id: 8, title: 'Termos Fincan Paslanmayan Polad 500ml', cat: 'Ev', img: '/images/p10.jpg', price: 16.50, old: 29.00, disc: '-43%', sold: '1.8k+ satılıb', rating: 4.8, choice: true, desc: '12 saat isti, 24 saat soyuq saxlayır. Avtomobil fincan yerinə tam uyğundur.' },
    { id: 9, title: 'Yüngül İdman və Gündəlik Qaçış Ayaqqabısı', cat: 'Geyim', img: '/images/p13.jpg', price: 42.00, old: 84.00, disc: '-50%', sold: '670+ satılıb', rating: 4.7, choice: true, desc: 'Nəfəs alan torlu üst material və yumşaq amortizasiyalı altlıq.' },
    { id: 10, title: 'Polarizasiyalı Klassik Qara Gün Eynəyi UV400', cat: 'Geyim', img: '/images/p14.jpg', price: 14.90, old: 32.00, disc: '-53%', sold: '2.4k+ satılıb', rating: 4.8, choice: false, desc: 'Tam UV400 qoruma, günəş parıltısını kəsən polarizə linza və sərt qutu.' },
    { id: 11, title: 'Portativ Bluetooth Dinamik Suya Davamlı', cat: 'Elektronika', img: '/images/p4.jpg', price: 34.90, old: 68.00, disc: '-49%', sold: '890+ satılıb', rating: 4.8, choice: true, desc: '360° güclü bas səs, IPX6 suya davamlı parça və 15 saat işləmə.' },
    { id: 12, title: 'Qatlanan Alüminium Noutbuk Altlığı', cat: 'Ev', img: '/images/p11.jpg', price: 21.00, old: 39.00, disc: '-46%', sold: '1.5k+ satılıb', rating: 4.9, choice: true, desc: '6 pilləli hündürlük tənzimlənməsi, sürüşməyən silikon dayaqlar.' },
    { id: 13, title: 'Mini Masaüstü Hava Nəmləndiricisi LED', cat: 'Ev', img: '/images/p12.jpg', price: 15.90, old: 30.00, disc: '-47%', sold: '1.2k+ satılıb', rating: 4.6, choice: false, desc: 'Səssiz ultrasəs buxarlandırma, 350ml su çəni və USB qidalanma.' },
    { id: 14, title: 'Nazik Təbii Dəri Kartqabı / Pulqabı', cat: 'Aksesuar', img: '/images/p15.jpg', price: 19.50, old: 38.00, disc: '-49%', sold: '950+ satılıb', rating: 4.8, choice: true, desc: 'RFID qoruyuculu 6 kart bölməsi və nazik cib dizaynı.' },
    { id: 15, title: 'TWS Mini Qulaqlıq Studio Edition', cat: 'Elektronika', img: '/images/p1.jpg', price: 24.00, old: 48.00, disc: '-50%', sold: '630+ satılıb', rating: 4.7, choice: false, desc: 'Bluetooth 5.3 sürətli bağlantı, sensorlu idarəetmə və aydın mikrofon.' },
    { id: 16, title: 'Smart Fitness Qolbaq və Nəbz Ölçən', cat: 'Saatlar', img: '/images/p5.jpg', price: 31.90, old: 60.00, disc: '-47%', sold: '740+ satılıb', rating: 4.7, choice: false, desc: 'Addım, yuxu və ürək ritmi izləmə, 10 gün batareya ömrü.' },
    { id: 17, title: 'Biznes Üslublu Səyahət Bel Çantası', cat: 'Aksesuar', img: '/images/p7.jpg', price: 41.00, old: 79.00, disc: '-48%', sold: '320+ satılıb', rating: 4.9, choice: true, desc: 'Geniş iç həcm, gizli arxa cib və nəfəs alan kürək hissəsi.' },
    { id: 18, title: 'Premium Paslanmayan Polad Klassik Saat', cat: 'Saatlar', img: '/images/p6.jpg', price: 58.00, old: 115.00, disc: '-50%', sold: '210+ satılıb', rating: 4.9, choice: true, desc: 'Tarix göstəricisi, ağır polad korpus və hədiyyə qutusu daxildir.' },
    { id: 19, title: 'Ortopedik Yüngül İdman Krossovkası', cat: 'Geyim', img: '/images/p13.jpg', price: 47.50, old: 90.00, disc: '-47%', sold: '510+ satılıb', rating: 4.8, choice: false, desc: 'Uzun gəzinti və idman üçün ultra yüngül EVA altlıq.' },
    { id: 20, title: 'Mat Qara Termos Stəkan Ofis və Yol Üçün', cat: 'Ev', img: '/images/p10.jpg', price: 14.20, old: 26.00, disc: '-45%', sold: '1.3k+ satılıb', rating: 4.7, choice: false, desc: 'Sızdırmaz qapaq kilidi, 304 qida dərəcəli paslanmayan polad.' }
  ];

  const cartItems = []; // [{ product, qty }]
  let unreadWhileHidden = 0;
  let activeCategory = 'all';
  let currentProduct = null;

  // === ELEMENTLƏR ===
  const shopView = document.getElementById('shop-view');
  const shopPromo = document.getElementById('shop-promo');
  const shopLogo = document.getElementById('shop-logo');
  const promoToast = document.getElementById('promo-toast');
  const ptImg = document.getElementById('pt-img');
  const ptBadge = document.getElementById('pt-badge');
  const ptTitle = document.getElementById('pt-title');
  const ptSub = document.getElementById('pt-sub');
  const ptViewBtn = document.getElementById('pt-view');
  const ptCloseBtn = document.getElementById('pt-close');
  const shopSearchForm = document.getElementById('shop-search-form');
  const shopSearchInput = document.getElementById('shop-search-input');
  const shopSort = document.getElementById('shop-sort');
  const shopGrid = document.getElementById('shop-grid');
  const shopGridTitle = document.getElementById('shop-grid-title');
  const shopCount = document.getElementById('shop-count');
  const shopCartBtn = document.getElementById('shop-cart-btn');
  const shopCartBadge = document.getElementById('shop-cart-badge');
  const shopCats = document.getElementById('shop-cats');

  const productModal = document.getElementById('product-modal');
  const pmClose = document.getElementById('pm-close');
  const pmImg = document.getElementById('pm-img');
  const pmTag = document.getElementById('pm-tag');
  const pmTitle = document.getElementById('pm-title');
  const pmMeta = document.getElementById('pm-meta');
  const pmPrice = document.getElementById('pm-price');
  const pmOld = document.getElementById('pm-old');
  const pmDisc = document.getElementById('pm-disc');
  const pmDesc = document.getElementById('pm-desc');
  const pmAdd = document.getElementById('pm-add');

  const cartModal = document.getElementById('cart-modal');
  const cartClose = document.getElementById('cart-close');
  const cartItemsEl = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const cartClearBtn = document.getElementById('cart-clear');
  const cartCheckoutBtn = document.getElementById('cart-checkout');

  const authView = document.getElementById('auth-view');
  const waShell = document.getElementById('wa-shell');

  const authTitle = document.getElementById('auth-title');
  const authSubtitle = document.getElementById('auth-subtitle');
  const authForm = document.getElementById('auth-form');
  const wrapDisplayName = document.getElementById('wrap-display-name');
  const authDisplayName = document.getElementById('auth-display-name');
  const authUsername = document.getElementById('auth-username');
  const authPassword = document.getElementById('auth-password');
  const authError = document.getElementById('auth-error');
  const authSubmit = document.getElementById('auth-submit');
  const btnPanicAuth = document.getElementById('btn-panic-auth');

  const waSidebar = document.getElementById('wa-sidebar');
  const waMain = document.getElementById('wa-main');
  const waEmpty = document.getElementById('wa-empty');
  const waThread = document.getElementById('wa-thread');
  const whoamiLabel = document.getElementById('whoami-label');
  const emptyHintText = document.getElementById('empty-hint-text');
  const chatListEl = document.getElementById('chat-list');
  const chatSearchInput = document.getElementById('chat-search');

  const activeAvatar = document.getElementById('active-avatar');
  const activeName = document.getElementById('active-name');
  const activeStatus = document.getElementById('active-status');
  const messagesEl = document.getElementById('messages');
  const msgForm = document.getElementById('msg-form');
  const photoInput = document.getElementById('photo-input');
  const btnPhoto = document.getElementById('btn-photo');
  const btnVoice = document.getElementById('btn-voice');
  const msgInput = document.getElementById('msg-input');
  const imgViewerModal = document.getElementById('img-viewer-modal');
  const imgViewerSrc = document.getElementById('img-viewer-src');
  const ttlSelect = document.getElementById('ttl-select');

  const btnNewUser = document.getElementById('btn-new-user');
  const btnEnablePush = document.getElementById('btn-enable-push');
  const btnBack = document.getElementById('btn-back');
  const btnClearChat = document.getElementById('btn-clear-chat');
  const btnSettings = document.getElementById('btn-settings');
  const btnPanicList = document.getElementById('btn-panic-list');
  const btnPanicChat = document.getElementById('btn-panic-chat');
  const btnCall = document.getElementById('btn-call');
  const callBar = document.getElementById('call-bar');
  const callBarText = document.getElementById('call-bar-text');
  const btnMuteCall = document.getElementById('btn-mute-call');
  const btnEndCall = document.getElementById('btn-end-call');
  const incomingCallModal = document.getElementById('incoming-call-modal');
  const incCallName = document.getElementById('inc-call-name');
  const btnRejectCall = document.getElementById('btn-reject-call');
  const btnAcceptCall = document.getElementById('btn-accept-call');
  const remoteAudio = document.getElementById('remote-audio');

  const newUserModal = document.getElementById('new-user-modal');
  const nuDisplay = document.getElementById('nu-display');
  const nuUsername = document.getElementById('nu-username');
  const nuPassword = document.getElementById('nu-password');
  const nuError = document.getElementById('nu-error');
  const btnCreateNu = document.getElementById('btn-create-nu');
  const btnCancelNu = document.getElementById('btn-cancel-nu');

  const settingsModal = document.getElementById('settings-modal');
  const inputKeyword = document.getElementById('input-keyword');
  const chkSound = document.getElementById('chk-sound');
  const chkNotify = document.getElementById('chk-notify');
  const btnPushSettings = document.getElementById('btn-push-settings');
  const btnTestPush = document.getElementById('btn-test-push');
  const pushStatusText = document.getElementById('push-status-text');
  const adminUsersSection = document.getElementById('admin-users-section');
  const adminUsersList = document.getElementById('admin-users-list');
  const btnSaveSettings = document.getElementById('btn-save-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const btnLogout = document.getElementById('btn-logout');

  // === MAĞAZA RENDER VƏ AXTARIŞ ===
  function updateCartBadge() {
    const realQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
    shopCartBadge.textContent = String(realQty + unreadWhileHidden);
  }

  function addToCart(product) {
    const existing = cartItems.find((i) => i.product.id === product.id);
    if (existing) existing.qty += 1;
    else cartItems.push({ product, qty: 1 });
    updateCartBadge();
  }

  function openProductModal(p) {
    currentProduct = p;
    pmImg.src = p.img;
    pmImg.alt = p.title;
    pmTag.classList.toggle('hidden', !p.choice);
    pmTitle.textContent = p.title;
    pmMeta.textContent = `⭐ ${p.rating} • ${p.sold} • ${p.cat}`;
    pmPrice.textContent = `${p.price.toFixed(2)} ₼`;
    pmOld.textContent = `${p.old.toFixed(2)} ₼`;
    pmDisc.textContent = p.disc;
    pmDesc.textContent = p.desc;
    productModal.classList.remove('hidden');
  }

  function renderCartModal() {
    cartItemsEl.innerHTML = '';
    if (cartItems.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'padding:24px;text-align:center;color:#757575;font-size:13.5px;';
      empty.textContent = 'Səbətiniz boşdur.';
      cartItemsEl.appendChild(empty);
      cartTotalEl.textContent = '0.00 ₼';
      return;
    }

    let total = 0;
    for (const item of cartItems) {
      total += item.product.price * item.qty;
      const row = document.createElement('div');
      row.className = 'cart-row';

      const img = document.createElement('img');
      img.src = item.product.img;
      img.alt = item.product.title;

      const info = document.createElement('div');
      info.className = 'cart-row-info';
      const t = document.createElement('div');
      t.className = 'cart-row-title';
      t.textContent = `${item.product.title} (x${item.qty})`;
      const pr = document.createElement('div');
      pr.className = 'cart-row-price';
      pr.textContent = `${(item.product.price * item.qty).toFixed(2)} ₼`;
      info.append(t, pr);

      row.append(img, info);
      cartItemsEl.appendChild(row);
    }
    cartTotalEl.textContent = `${total.toFixed(2)} ₼`;
  }

  function renderProducts(query = '') {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      const catOk = activeCategory === 'all' || p.cat === activeCategory;
      const textOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.cat.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q);
      return catOk && textOk;
    });

    const sortBy = shopSort.value;
    if (sortBy === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);

    shopGridTitle.textContent = q ? `"${query.trim()}" üzrə nəticələr` : 'Sizin üçün seçilmişlər';
    shopCount.textContent = `${list.length} məhsul`;
    shopGrid.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'grid-column:1/-1;padding:36px 16px;text-align:center;color:#757575;';
      empty.textContent = 'Bu axtarış üzrə məhsul tapılmadı.';
      shopGrid.appendChild(empty);
      return;
    }

    for (const p of list) {
      const card = document.createElement('article');
      card.className = 'product-card';

      const thumb = document.createElement('div');
      thumb.className = 'product-thumb';
      const img = document.createElement('img');
      img.src = p.img;
      img.alt = p.title;
      img.loading = 'lazy';
      thumb.appendChild(img);

      const disc = document.createElement('span');
      disc.className = 'product-disc';
      disc.textContent = p.disc;
      thumb.appendChild(disc);

      if (p.choice) {
        const ch = document.createElement('span');
        ch.className = 'product-choice';
        ch.textContent = 'Choice';
        thumb.appendChild(ch);
      }

      const body = document.createElement('div');
      body.className = 'product-body';

      const title = document.createElement('div');
      title.className = 'product-title';
      title.textContent = p.title;

      const meta = document.createElement('div');
      meta.className = 'product-meta';
      meta.textContent = `⭐ ${p.rating} • ${p.sold}`;

      const ship = document.createElement('div');
      ship.className = 'product-ship';
      ship.textContent = 'Pulsuz çatdırılma';

      const priceRow = document.createElement('div');
      priceRow.className = 'product-price-row';
      const price = document.createElement('span');
      price.className = 'product-price';
      price.textContent = `${p.price.toFixed(2)} ₼`;
      const old = document.createElement('span');
      old.className = 'product-old';
      old.textContent = `${p.old.toFixed(2)} ₼`;
      priceRow.append(price, old);

      const addBtn = document.createElement('button');
      addBtn.className = 'add-cart-btn';
      addBtn.type = 'button';
      addBtn.textContent = 'Səbətə at';
      addBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        addToCart(p);
        addBtn.textContent = '✓ Səbətdədir';
        setTimeout(() => {
          addBtn.textContent = 'Səbətə at';
        }, 1200);
      });

      body.append(title, meta, ship, priceRow, addBtn);
      card.append(thumb, body);
      card.addEventListener('click', () => openProductModal(p));
      shopGrid.appendChild(card);
    }
  }

  shopCats.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-pill');
    if (!btn) return;
    document.querySelectorAll('.cat-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.cat;
    renderProducts(shopSearchInput.value);
  });

  shopSort.addEventListener('change', () => renderProducts(shopSearchInput.value));

  shopLogo.addEventListener('click', () => {
    activeCategory = 'all';
    shopSearchInput.value = '';
    shopSort.value = 'popular';
    document.querySelectorAll('.cat-pill').forEach((b, i) => b.classList.toggle('active', i === 0));
    renderProducts('');
  });

  shopSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = shopSearchInput.value.trim().toLowerCase();
    if (q && q === secretKeyword) {
      shopSearchInput.value = '';
      renderProducts('');
      unlockPortal();
      return;
    }
    renderProducts(shopSearchInput.value);
  });

  pmClose.addEventListener('click', () => productModal.classList.add('hidden'));
  pmAdd.addEventListener('click', () => {
    if (!currentProduct) return;
    addToCart(currentProduct);
    pmAdd.textContent = '✓ Səbətə əlavə olundu';
    setTimeout(() => {
      pmAdd.textContent = 'Səbətə əlavə et';
      productModal.classList.add('hidden');
    }, 700);
  });

  shopCartBtn.addEventListener('click', () => {
    renderCartModal();
    cartModal.classList.remove('hidden');
  });
  cartClose.addEventListener('click', () => cartModal.classList.add('hidden'));
  cartClearBtn.addEventListener('click', () => {
    cartItems.length = 0;
    updateCartBadge();
    renderCartModal();
  });
  cartCheckoutBtn.addEventListener('click', () => {
    if (cartItems.length === 0) return;
    alert('Sifariş sorğunuz qəbul edildi! Tezliklə təsdiq mesajı alacaqsınız.');
    cartItems.length = 0;
    updateCartBadge();
    cartModal.classList.add('hidden');
  });

  renderProducts('');

  // === SƏS VƏ KAMUFLYAJ BİLDİRİŞ ===
  function playSubtleTick() {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 660;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {}
  }

  const PROMO_CODES = ['BAZAR50', 'VIP15', 'CHOICE30', 'FLASH40', 'EXPRESS20', 'KUPON25'];
  let promoToastProduct = null;
  let promoToastTimer = null;

  ptCloseBtn.addEventListener('click', () => {
    promoToast.classList.add('hidden');
  });

  ptViewBtn.addEventListener('click', () => {
    promoToast.classList.add('hidden');
    if (promoToastProduct) openProductModal(promoToastProduct);
  });

  function showDisguisedNotification() {
    const p = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const code = PROMO_CODES[Math.floor(Math.random() * PROMO_CODES.length)];

    // 1) Mağazanın yuxarı lentini və alt-sağ mal təqdimatı pəncərəsini yenilə
    promoToastProduct = p;
    ptImg.src = p.img;
    ptBadge.textContent = `⚡ ${p.disc} Özəl Endirim • Kod: ${code}`;
    ptTitle.textContent = p.title;
    ptSub.textContent = `İndi cəmi ${p.price.toFixed(2)} ₼ (${p.old.toFixed(2)} ₼ əvəzinə)`;
    promoToast.classList.remove('hidden');

    if (shopPromo) {
      shopPromo.textContent = `🎁 Yeni Təklif: ${p.title} (${p.disc}) — Promo kod: ${code}`;
    }

    // 2) Brauzer / telefon bildirişi (mobil PWA-da ServiceWorker üzərindən göstərilir)
    if (!notifyEnabled || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      const nTitle = `ExpressBazar • ${p.disc} Endirim`;
      const nOpts = {
        body: `${p.title} cəmi ${p.price.toFixed(2)} ₼! Promo kod: ${code}`,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'expressbazar-promo',
        renotify: true,
        data: { url: '/' }
      };
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => reg.showNotification(nTitle, nOpts))
          .catch(() => {
            try {
              new Notification(nTitle, { body: nOpts.body, silent: false, tag: nOpts.tag });
            } catch {}
          });
      } else {
        try {
          new Notification(nTitle, { body: nOpts.body, silent: false, tag: nOpts.tag });
        } catch {}
      }
    }
  }

  // === ŞİFRƏLƏMƏ (AES-GCM-256) ===
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    const chunk = 0x8000;
    let bin = '';
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function b64ToBuf(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  async function importRoomAesKey(keyB64) {
    return crypto.subtle.importKey(
      'raw',
      b64ToBuf(keyB64),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptForRoom(aesKey, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      enc.encode(JSON.stringify(obj))
    );
    return { iv: bufToB64(iv), ct: bufToB64(ct) };
  }

  async function decryptForRoom(aesKey, ivB64, ctB64) {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(b64ToBuf(ivB64)) },
      aesKey,
      b64ToBuf(ctB64)
    );
    return JSON.parse(dec.decode(plain));
  }

  // === ÇAT VƏZİYYƏTİ ===
  let currentUser = null;
  let isSetupMode = false;
  let isUnlocked = false;
  let isShellOpen = false;
  let activeRoomId = null;
  let ws = null;
  let wsAuthed = false;

  const runtimeRooms = new Map();

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' });
  }

  async function api(url, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(url, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && authToken && !url.startsWith('/api/auth/login')) {
      authToken = '';
      localStorage.removeItem(STORAGE_TOKEN);
      currentUser = null;
      if (isUnlocked) {
        newUserModal.classList.add('hidden');
        settingsModal.classList.add('hidden');
        showAuthScreen();
      }
    }
    if (!res.ok) throw new Error(data.error || 'Xəta baş verdi');
    return data;
  }

  function loadAdminBackup() {
    try {
      const u = JSON.parse(localStorage.getItem(STORAGE_ADMIN_BACKUP) || '[]');
      return Array.isArray(u) ? u : [];
    } catch {
      return [];
    }
  }

  function loadAdminDeleted() {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_ADMIN_DELETED) || '[]');
      return Array.isArray(d) ? d : [];
    } catch {
      return [];
    }
  }

  function saveAdminBackup(chats) {
    if (currentUser?.role !== 'admin') return;
    const deleted = new Set(loadAdminDeleted());
    const map = new Map();
    for (const c of loadAdminBackup()) {
      if (c && c.username && !deleted.has(c.username)) map.set(c.username, c);
    }
    for (const c of chats) {
      if (c && c.username && c.passwordHash && !deleted.has(c.username)) {
        map.set(c.username, c);
      }
    }
    localStorage.setItem(STORAGE_ADMIN_BACKUP, JSON.stringify(Array.from(map.values())));
  }

  async function syncAdminBackupIfNeeded(serverChats) {
    if (currentUser?.role !== 'admin') return serverChats;
    saveAdminBackup(serverChats);
    const backup = loadAdminBackup();
    const deletedUsernames = loadAdminDeleted();
    const serverNames = new Set(serverChats.map((c) => c.username));
    const missingOnServer = backup.some((b) => !serverNames.has(b.username));
    const staleOnServer = deletedUsernames.some((u) => serverNames.has(u));
    if (!missingOnServer && !staleOnServer) return serverChats;

    try {
      const res = await api('/api/admin/sync-users', {
        method: 'POST',
        body: JSON.stringify({ users: backup, deletedUsernames })
      });
      saveAdminBackup(res.chats || []);
      return res.chats || serverChats;
    } catch {
      return serverChats;
    }
  }

  function getMsgStorageKey(roomId) {
    return `calc_msgs_v1_${currentUser?.username || 'u'}_${roomId}`;
  }

  function loadRoomMessages(roomId) {
    try {
      const list = JSON.parse(localStorage.getItem(getMsgStorageKey(roomId)) || '[]');
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveRoomMessages(roomObj) {
    if (!roomObj || !roomObj.chat?.roomId) return;
    const key = getMsgStorageKey(roomObj.chat.roomId);
    const trimmed = roomObj.messages.slice(-80);
    for (let start = 0; start < trimmed.length; start += 5) {
      try {
        localStorage.setItem(key, JSON.stringify(trimmed.slice(start)));
        return;
      } catch {
        // Yaddaş dolarsa ən köhnə mesajları atıb yenisini saxla
      }
    }
    try {
      localStorage.setItem(key, '[]');
    } catch {}
  }

  async function fetchRemoteHistory(roomId) {
    if (!authToken || ttlSelect.value === '0') return;
    const r = runtimeRooms.get(roomId);
    if (!r) return;
    try {
      const res = await api(`/api/rooms/${encodeURIComponent(roomId)}/messages`);
      if (!Array.isArray(res.messages) || res.messages.length === 0) return;

      const existingIds = new Set(r.messages.map((m) => m.id));
      let added = false;
      for (const item of res.messages) {
        if (!item || !item.iv || !item.ct) continue;
        const msgId = item.id || `${item.iv}:${item.ct.slice(0, 12)}`;
        if (existingIds.has(msgId)) continue;
        try {
          const payload = await decryptForRoom(r.aesKey, item.iv, item.ct);
          r.messages.push({
            id: msgId,
            kind: payload.kind || 'text',
            text: payload.text || '',
            dataUrl: payload.dataUrl || '',
            isMe: payload.senderRole ? payload.senderRole === currentUser?.role : false,
            ts: payload.ts || Date.now()
          });
          existingIds.add(msgId);
          added = true;
        } catch {}
      }
      if (added) {
        r.messages.sort((a, b) => a.ts - b.ts);
        saveRoomMessages(r);
        if (isShellOpen) {
          renderChatList();
          if (activeRoomId === roomId) renderActiveMessages();
        }
      }
    } catch {}
  }

  async function syncChats(chats) {
    const validIds = new Set(chats.map((c) => c.roomId));
    for (const rid of runtimeRooms.keys()) {
      if (!validIds.has(rid)) runtimeRooms.delete(rid);
    }
    for (const chat of chats) {
      if (!runtimeRooms.has(chat.roomId)) {
        const aesKey = await importRoomAesKey(chat.roomKey);
        runtimeRooms.set(chat.roomId, {
          chat,
          aesKey,
          messages: loadRoomMessages(chat.roomId),
          unread: 0,
          peerCount: 0
        });
      } else {
        runtimeRooms.get(chat.roomId).chat = chat;
      }
      if (ws && ws.readyState === WebSocket.OPEN && wsAuthed) {
        ws.send(JSON.stringify({ type: 'join', room: chat.roomId }));
      }
      fetchRemoteHistory(chat.roomId);
    }
  }

  function connectWS() {
    if (!authToken) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}`);
    wsAuthed = false;

    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ type: 'auth', token: authToken }));
    });

    ws.addEventListener('message', async (ev) => {
      let data;
      try {
        data = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (data.type === 'auth_ok') {
        wsAuthed = true;
        ws.send(JSON.stringify({ type: 'presence', active: document.visibilityState === 'visible' }));
        for (const roomId of runtimeRooms.keys()) {
          ws.send(JSON.stringify({ type: 'join', room: roomId }));
        }
        return;
      }

      if (data.type === 'auth_err') {
        authToken = '';
        localStorage.removeItem(STORAGE_TOKEN);
        currentUser = null;
        return;
      }

      if (data.type === 'peers' && data.room && runtimeRooms.has(data.room)) {
        runtimeRooms.get(data.room).peerCount = data.count;
        if (data.room === activeRoomId) updateActiveHeaderStatus();
        return;
      }

      if (data.type === 'cleared' && data.room && runtimeRooms.has(data.room)) {
        const r = runtimeRooms.get(data.room);
        r.messages = [];
        saveRoomMessages(r);
        if (isShellOpen) {
          renderChatList();
          if (activeRoomId === data.room) renderActiveMessages();
        }
        return;
      }

      if (data.type === 'call_offer' && data.room && data.sdp && runtimeRooms.has(data.room)) {
        if (callPc || callRoomId) {
          sendCallSignal({ type: 'call_reject', room: data.room });
          return;
        }
        pendingCallOffer = {
          room: data.room,
          sdp: data.sdp,
          callerName: data.callerName || ''
        };
        pendingIceCandidates = [];
        if (!isShellOpen) {
          unreadWhileHidden += 1;
          updateCartBadge();
          playSubtleTick();
          showDisguisedNotification();
        } else {
          showIncomingCallPrompt(pendingCallOffer);
        }
        return;
      }

      if (data.type === 'call_answer' && data.room && data.sdp) {
        if (callPc && callRoomId === data.room) {
          try {
            await callPc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            for (const cand of pendingIceCandidates) {
              if (cand.room === data.room) {
                await callPc.addIceCandidate(new RTCIceCandidate(cand.candidate)).catch(() => {});
              }
            }
            pendingIceCandidates = [];
            const name = runtimeRooms.get(data.room)?.chat.name || 'Şəxs';
            if (callPc.connectionState === 'connected') {
              startCallTimer();
            } else {
              callBarText.textContent = `📞 ${name} • Bağlanır...`;
            }
          } catch {
            endCall(true);
          }
        }
        return;
      }

      if (data.type === 'call_ice' && data.room && data.candidate) {
        if (callPc && callRoomId === data.room && callPc.remoteDescription) {
          await callPc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => {});
        } else if ((pendingCallOffer && pendingCallOffer.room === data.room) || (callPc && callRoomId === data.room)) {
          pendingIceCandidates.push({ room: data.room, candidate: data.candidate });
        }
        return;
      }

      if ((data.type === 'call_reject' || data.type === 'call_end') && data.room) {
        if (pendingCallOffer && pendingCallOffer.room === data.room) {
          stopRingTone();
          pendingCallOffer = null;
          pendingIceCandidates = [];
          incomingCallModal.classList.add('hidden');
        }
        if (callRoomId === data.room) {
          endCall(false);
        }
        return;
      }

      if (data.type === 'msg' && data.room && data.iv && data.ct && runtimeRooms.has(data.room)) {
        const r = runtimeRooms.get(data.room);
        try {
          const payload = await decryptForRoom(r.aesKey, data.iv, data.ct);
          const msgId = data.id || crypto.randomUUID();
          if (r.messages.some((m) => m.id === msgId)) return;
          const isMe = payload.senderRole ? payload.senderRole === currentUser?.role : false;
          const msgItem = {
            id: msgId,
            kind: payload.kind || 'text',
            text: payload.text || '',
            dataUrl: payload.dataUrl || '',
            isMe,
            ts: payload.ts || Date.now()
          };
          r.messages.push(msgItem);
          saveRoomMessages(r);
          scheduleAutoDelete(r, msgItem.id);

          if (isShellOpen && activeRoomId === data.room) {
            renderActiveMessages();
            renderChatList();
          } else {
            if (!isMe) r.unread += 1;
            renderChatList();
            if (!isMe) {
              if (!isShellOpen) {
                unreadWhileHidden += 1;
                updateCartBadge();
                playSubtleTick();
                showDisguisedNotification();
              } else {
                playSubtleTick();
              }
            }
          }
        } catch {}
      }
    });

    ws.addEventListener('close', () => {
      wsAuthed = false;
      for (const r of runtimeRooms.values()) r.peerCount = 0;
      updateActiveHeaderStatus();
      if (authToken) setTimeout(connectWS, 2500);
    });
  }

  function sendPresenceState() {
    if (ws && ws.readyState === WebSocket.OPEN && wsAuthed) {
      ws.send(JSON.stringify({ type: 'presence', active: document.visibilityState === 'visible' }));
    }
  }

  document.addEventListener('visibilitychange', sendPresenceState);
  window.addEventListener('pagehide', () => {
    if (ws && ws.readyState === WebSocket.OPEN && wsAuthed) {
      ws.send(JSON.stringify({ type: 'presence', active: false }));
    }
  });
  window.addEventListener('pageshow', sendPresenceState);

  function scheduleAutoDelete(roomObj, msgId) {
    const ttlSec = parseInt(ttlSelect.value, 10);
    if (ttlSec > 0) {
      setTimeout(() => {
        roomObj.messages = roomObj.messages.filter((m) => m.id !== msgId);
        saveRoomMessages(roomObj);
        if (activeRoomId === roomObj.chat.roomId && isShellOpen) {
          renderActiveMessages();
        }
        renderChatList();
      }, ttlSec * 1000);
    }
  }

  function renderChatList() {
    const q = chatSearchInput.value.trim().toLowerCase();
    chatListEl.innerHTML = '';

    const entries = Array.from(runtimeRooms.values()).filter((r) =>
      r.chat.name.toLowerCase().includes(q)
    );

    if (entries.length === 0) {
      const note = document.createElement('div');
      note.style.cssText = 'padding:24px 16px;text-align:center;color:#8696a0;font-size:13px;';
      note.textContent = currentUser?.role === 'admin'
        ? 'Hələ istifadəçi yaratmamısınız. Yuxarıdakı ＋ düyməsinə basıb Login/Parol yaradın.'
        : 'Söhbət tapılmadı.';
      chatListEl.appendChild(note);
      return;
    }

    for (const r of entries) {
      const item = document.createElement('div');
      item.className = `wa-chat-item ${r.chat.roomId === activeRoomId ? 'active' : ''}`;

      const avatar = document.createElement('div');
      avatar.className = 'wa-avatar';
      avatar.textContent = r.chat.name.slice(0, 1);

      const meta = document.createElement('div');
      meta.className = 'wa-chat-meta';
      const lastMsg = r.messages[r.messages.length - 1];

      const top = document.createElement('div');
      top.className = 'wa-chat-top';
      const nameEl = document.createElement('div');
      nameEl.className = 'wa-chat-name';
      nameEl.textContent = currentUser?.role === 'admin'
        ? `${r.chat.name} (@${r.chat.username})`
        : r.chat.name;
      const timeEl = document.createElement('div');
      timeEl.className = 'wa-chat-time';
      timeEl.textContent = lastMsg ? formatTime(lastMsg.ts) : '';
      top.append(nameEl, timeEl);

      const bottom = document.createElement('div');
      bottom.className = 'wa-chat-bottom';
      const prevEl = document.createElement('div');
      prevEl.className = 'wa-chat-preview';
      if (lastMsg) {
        const prefix = lastMsg.isMe ? 'Siz: ' : '';
        if (lastMsg.kind === 'image') prevEl.textContent = `${prefix}📷 Şəkil`;
        else if (lastMsg.kind === 'audio') prevEl.textContent = `${prefix}🎤 Səsli mesaj`;
        else prevEl.textContent = `${prefix}${lastMsg.text}`;
      } else {
        prevEl.textContent = 'Şifrəli söhbət hazırdır';
      }
      bottom.appendChild(prevEl);

      if (r.unread > 0) {
        const badge = document.createElement('span');
        badge.className = 'wa-badge';
        badge.textContent = String(r.unread);
        bottom.appendChild(badge);
      }

      meta.append(top, bottom);
      item.append(avatar, meta);

      item.addEventListener('click', () => openThread(r.chat.roomId));
      chatListEl.appendChild(item);
    }
  }

  function updateActiveHeaderStatus() {
    if (!activeRoomId || !runtimeRooms.has(activeRoomId)) return;
    const r = runtimeRooms.get(activeRoomId);
    if (r.peerCount > 1) {
      activeStatus.textContent = 'onlayn';
      activeStatus.className = 'wa-thread-status online';
    } else {
      activeStatus.textContent = 'qarşı tərəf gözlənilir';
      activeStatus.className = 'wa-thread-status';
    }
  }

  function renderActiveMessages() {
    if (!activeRoomId || !runtimeRooms.has(activeRoomId)) return;
    const r = runtimeRooms.get(activeRoomId);
    messagesEl.innerHTML = '';

    for (const m of r.messages) {
      const div = document.createElement('div');
      div.className = `msg ${m.isMe ? 'me' : 'them'}`;

      if (m.kind === 'image' && m.dataUrl) {
        const img = document.createElement('img');
        img.className = 'msg-img';
        img.src = m.dataUrl;
        img.alt = '';
        img.addEventListener('click', () => {
          imgViewerSrc.src = m.dataUrl;
          imgViewerModal.classList.remove('hidden');
        });
        div.appendChild(img);
      } else if (m.kind === 'audio' && m.dataUrl) {
        const audio = document.createElement('audio');
        audio.className = 'msg-audio';
        audio.controls = true;
        audio.preload = 'metadata';
        audio.src = m.dataUrl;
        div.appendChild(audio);
      } else {
        const body = document.createElement('div');
        body.textContent = m.text;
        div.appendChild(body);
      }

      const meta = document.createElement('div');
      meta.className = 'msg-meta';
      meta.textContent = formatTime(m.ts);

      div.appendChild(meta);
      messagesEl.appendChild(div);
    }
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function openThread(roomId) {
    const r = runtimeRooms.get(roomId);
    if (!r) return;
    activeRoomId = roomId;
    r.unread = 0;

    activeAvatar.textContent = r.chat.name.slice(0, 1);
    activeName.textContent = r.chat.name;
    updateActiveHeaderStatus();

    waEmpty.classList.add('hidden');
    waThread.classList.remove('hidden');
    waSidebar.classList.add('mobile-hidden');
    waMain.classList.remove('mobile-hidden');

    renderChatList();
    renderActiveMessages();
    fetchRemoteHistory(roomId);
    msgInput.focus();
  }

  function backToList() {
    activeRoomId = null;
    waThread.classList.add('hidden');
    waEmpty.classList.remove('hidden');
    waSidebar.classList.remove('mobile-hidden');
    waMain.classList.add('mobile-hidden');
    renderChatList();
  }

  function enterWhatsAppShell() {
    isShellOpen = true;
    unreadWhileHidden = 0;
    updateCartBadge();
    promoToast.classList.add('hidden');
    shopView.classList.add('hidden');
    productModal.classList.add('hidden');
    cartModal.classList.add('hidden');
    authView.classList.add('hidden');
    waShell.classList.remove('hidden');

    const isAdmin = currentUser?.role === 'admin';
    btnNewUser.classList.toggle('hidden', !isAdmin);
    whoamiLabel.textContent = currentUser?.displayName || '';
    emptyHintText.textContent = isAdmin
      ? 'Siyahıdan şəxs seçin və ya ＋ ilə yeni Login/Parol yaradın.'
      : 'Yazışmaq üçün siyahıdan söhbəti seçin.';

    renderChatList();
    connectWS();
    updatePushUiStatus();

    if (notifyEnabled && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        ensurePushSubscribed();
      } else if (Notification.permission === 'default') {
        Notification.requestPermission()
          .then((p) => {
            if (p === 'granted') ensurePushSubscribed();
            updatePushUiStatus();
          })
          .catch(() => {});
      }
    }

    if (!isAdmin && runtimeRooms.size === 1) {
      const onlyRoomId = runtimeRooms.keys().next().value;
      openThread(onlyRoomId);
    } else if (!activeRoomId) {
      waSidebar.classList.remove('mobile-hidden');
      waMain.classList.add('mobile-hidden');
      waThread.classList.add('hidden');
      waEmpty.classList.remove('hidden');
    }

    if (pendingCallOffer && runtimeRooms.has(pendingCallOffer.room)) {
      showIncomingCallPrompt(pendingCallOffer);
    }
  }

  async function showAuthScreen() {
    isShellOpen = false;
    shopView.classList.add('hidden');
    productModal.classList.add('hidden');
    cartModal.classList.add('hidden');
    waShell.classList.add('hidden');
    authView.classList.remove('hidden');
    authError.classList.add('hidden');
    authUsername.value = '';
    authPassword.value = '';

    try {
      const st = await api('/api/auth/status');
      isSetupMode = !st.hasAdmin;
    } catch {
      isSetupMode = false;
    }

    if (isSetupMode) {
      authTitle.textContent = 'İlk Quraşdırma';
      authSubtitle.textContent = 'Əsas hesabınız üçün login və parol təyin edin.';
      wrapDisplayName.classList.remove('hidden');
      authSubmit.textContent = 'Hesabı Yarat';
    } else {
      authTitle.textContent = 'Giriş';
      authSubtitle.textContent = 'Login və parolunuzu daxil edin.';
      wrapDisplayName.classList.add('hidden');
      authSubmit.textContent = 'Daxil ol';
    }
  }

  async function unlockPortal() {
    isUnlocked = true;
    if (authToken) {
      try {
        const me = await api('/api/auth/me');
        currentUser = me.user;
        const mergedChats = await syncAdminBackupIfNeeded(me.chats);
        await syncChats(mergedChats);
        enterWhatsAppShell();
        return;
      } catch {
        authToken = '';
        localStorage.removeItem(STORAGE_TOKEN);
        currentUser = null;
      }
    }
    await showAuthScreen();
  }

  function panicHide() {
    endCall(true);
    stopVoiceRecording(true);
    isUnlocked = false;
    isShellOpen = false;
    if (ttlSelect.value === '0') {
      for (const r of runtimeRooms.values()) {
        r.messages = [];
        r.unread = 0;
        saveRoomMessages(r);
      }
      messagesEl.innerHTML = '';
    }
    activeRoomId = null;
    imgViewerModal.classList.add('hidden');
    settingsModal.classList.add('hidden');
    newUserModal.classList.add('hidden');
    authView.classList.add('hidden');
    waShell.classList.add('hidden');
    shopView.classList.remove('hidden');
    shopSearchInput.value = '';
    renderProducts('');
  }

  // === HADİSƏLƏR ===
  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError.classList.add('hidden');
    const username = authUsername.value.trim();
    const password = authPassword.value;
    const displayName = authDisplayName.value.trim() || 'Admin';

    try {
      const endpoint = isSetupMode ? '/api/auth/setup-admin' : '/api/auth/login';
      const payload = isSetupMode ? { username, password, displayName } : { username, password };
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) });

      authToken = data.token;
      localStorage.setItem(STORAGE_TOKEN, authToken);
      currentUser = data.user;
      const mergedChats = await syncAdminBackupIfNeeded(data.chats);
      await syncChats(mergedChats);
      enterWhatsAppShell();
    } catch (err) {
      authError.textContent = err.message;
      authError.classList.remove('hidden');
    }
  });

  chatSearchInput.addEventListener('input', renderChatList);
  btnBack.addEventListener('click', backToList);
  btnPanicAuth.addEventListener('click', panicHide);
  btnPanicList.addEventListener('click', panicHide);
  btnPanicChat.addEventListener('click', panicHide);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isUnlocked) {
      panicHide();
    }
  });

  async function sendEncryptedMessage(payloadObj) {
    if (!activeRoomId) return false;
    if (!ws || ws.readyState !== WebSocket.OPEN || !wsAuthed) {
      connectWS();
      alert('Bağlantı yenilənir, 2 saniyə sonra yenidən göndərin.');
      return false;
    }
    const r = runtimeRooms.get(activeRoomId);
    if (!r) return false;

    const ts = Date.now();
    const msgId = crypto.randomUUID();
    const senderRole = currentUser?.role || 'user';
    const encrypted = await encryptForRoom(r.aesKey, { ...payloadObj, senderRole, ts });
    ws.send(JSON.stringify({ type: 'msg', id: msgId, room: activeRoomId, ...encrypted }));

    const msgItem = {
      id: msgId,
      kind: payloadObj.kind || 'text',
      text: payloadObj.text || '',
      dataUrl: payloadObj.dataUrl || '',
      isMe: true,
      ts
    };
    r.messages.push(msgItem);
    saveRoomMessages(r);
    scheduleAutoDelete(r, msgItem.id);
    renderActiveMessages();
    renderChatList();
    return true;
  }

  msgForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = msgInput.value.trim();
    if (!text) return;
    const ok = await sendEncryptedMessage({ kind: 'text', text });
    if (ok) msgInput.value = '';
  });

  // === ŞƏKİL GÖNDƏRMƏ ===
  function compressImageToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const maxSide = 760;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Şəkil oxunmadı'));
      };
      img.src = url;
    });
  }

  btnPhoto.addEventListener('click', () => {
    if (!activeRoomId) return;
    photoInput.value = '';
    photoInput.click();
  });

  photoInput.addEventListener('change', async () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      await sendEncryptedMessage({ kind: 'image', dataUrl });
    } catch {
      alert('Şəkil göndərilə bilmədi.');
    }
  });

  imgViewerModal.addEventListener('click', () => {
    imgViewerModal.classList.add('hidden');
    imgViewerSrc.src = '';
  });

  // === SƏSLİ MESAJ YAZMA ===
  let mediaRecorder = null;
  let audioChunks = [];
  let recordStream = null;
  let recordTimer = null;
  let recordSeconds = 0;
  let discardRecording = false;

  function stopVoiceRecording(discard = false) {
    discardRecording = discard;
    if (recordTimer) {
      clearInterval(recordTimer);
      recordTimer = null;
    }
    btnVoice.classList.remove('recording');
    btnVoice.textContent = '🎤';
    msgInput.placeholder = 'Mesaj yazın';
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    } else if (recordStream) {
      recordStream.getTracks().forEach((t) => t.stop());
      recordStream = null;
    }
  }

  btnVoice.addEventListener('click', async () => {
    if (!activeRoomId) return;
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      stopVoiceRecording(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      alert('Bu brauzerdə səs yazma dəstəklənmir.');
      return;
    }

    try {
      recordStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeTypes = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
      const chosenMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m));
      mediaRecorder = chosenMime
        ? new MediaRecorder(recordStream, { mimeType: chosenMime })
        : new MediaRecorder(recordStream);

      audioChunks = [];
      discardRecording = false;
      recordSeconds = 0;

      mediaRecorder.addEventListener('dataavailable', (ev) => {
        if (ev.data && ev.data.size > 0) audioChunks.push(ev.data);
      });

      mediaRecorder.addEventListener('stop', () => {
        if (recordStream) {
          recordStream.getTracks().forEach((t) => t.stop());
          recordStream = null;
        }
        if (discardRecording || audioChunks.length === 0) return;

        const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          if (typeof reader.result === 'string') {
            try {
              await sendEncryptedMessage({ kind: 'audio', dataUrl: reader.result });
            } catch {
              alert('Səsli mesaj göndərilə bilmədi.');
            }
          }
        };
        reader.readAsDataURL(blob);
      });

      mediaRecorder.start(250);
      btnVoice.classList.add('recording');
      btnVoice.textContent = '⏹';
      msgInput.placeholder = '🔴 Səs yazılır... 0:00 (bitirmək üçün ⏹ basın)';
      recordTimer = setInterval(() => {
        recordSeconds += 1;
        const m = Math.floor(recordSeconds / 60);
        const s = String(recordSeconds % 60).padStart(2, '0');
        msgInput.placeholder = `🔴 Səs yazılır... ${m}:${s} (bitirmək üçün ⏹ basın)`;
        if (recordSeconds >= 45) stopVoiceRecording(false);
      }, 1000);
    } catch {
      alert('Mikrofona icazə verilmədi.');
    }
  });

  // === SƏSLİ ZƏNG (WEBRTC) ===
  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };
  let callPc = null;
  let callLocalStream = null;
  let callRoomId = null;
  let callMuted = false;
  let callTimerInterval = null;
  let callSeconds = 0;
  let pendingCallOffer = null;
  let pendingIceCandidates = [];
  let ringInterval = null;

  function startRingTone() {
    if (!soundEnabled || ringInterval) return;
    const beep = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 520;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
      } catch {}
    };
    beep();
    ringInterval = setInterval(beep, 1800);
  }

  function stopRingTone() {
    if (ringInterval) {
      clearInterval(ringInterval);
      ringInterval = null;
    }
  }

  function sendCallSignal(payload) {
    if (ws && ws.readyState === WebSocket.OPEN && wsAuthed) {
      ws.send(JSON.stringify(payload));
    }
  }

  function startCallTimer() {
    if (callTimerInterval) return;
    callSeconds = 0;
    const renderTime = () => {
      const m = String(Math.floor(callSeconds / 60)).padStart(2, '0');
      const s = String(callSeconds % 60).padStart(2, '0');
      const name = (callRoomId && runtimeRooms.get(callRoomId)?.chat.name) || 'Söhbət';
      callBarText.textContent = `📞 ${name} • ${m}:${s}`;
    };
    renderTime();
    callTimerInterval = setInterval(() => {
      callSeconds += 1;
      renderTime();
    }, 1000);
  }

  function createCallPeerConnection(roomId) {
    const pc = new RTCPeerConnection(ICE_CONFIG);
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendCallSignal({ type: 'call_ice', room: roomId, candidate: ev.candidate });
      }
    };
    pc.ontrack = (ev) => {
      const [stream] = ev.streams;
      if (stream) {
        remoteAudio.srcObject = stream;
        remoteAudio.play().catch(() => {});
      }
    };
    pc.onconnectionstatechange = () => {
      if (!callPc || callPc !== pc) return;
      if (pc.connectionState === 'connected') {
        startCallTimer();
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        endCall(false);
      } else if (pc.connectionState === 'disconnected') {
        setTimeout(() => {
          if (callPc === pc && (pc.connectionState === 'disconnected' || pc.connectionState === 'failed')) {
            endCall(true);
          }
        }, 4000);
      }
    };
    return pc;
  }

  function endCall(notifyPeer = true) {
    stopRingTone();
    if (notifyPeer && callRoomId) {
      sendCallSignal({ type: 'call_end', room: callRoomId });
    }
    if (notifyPeer && pendingCallOffer?.room) {
      sendCallSignal({ type: 'call_reject', room: pendingCallOffer.room });
    }
    pendingCallOffer = null;
    pendingIceCandidates = [];
    incomingCallModal.classList.add('hidden');

    if (callTimerInterval) {
      clearInterval(callTimerInterval);
      callTimerInterval = null;
    }
    callSeconds = 0;
    if (callPc) {
      try {
        callPc.onicecandidate = null;
        callPc.ontrack = null;
        callPc.onconnectionstatechange = null;
        callPc.close();
      } catch {}
      callPc = null;
    }
    if (callLocalStream) {
      callLocalStream.getTracks().forEach((t) => t.stop());
      callLocalStream = null;
    }
    if (remoteAudio.srcObject) {
      remoteAudio.srcObject = null;
    }
    callRoomId = null;
    callMuted = false;
    btnMuteCall.classList.remove('muted');
    btnMuteCall.textContent = '🔇';
    callBar.classList.add('hidden');
  }

  function showIncomingCallPrompt(offerData) {
    if (!offerData) return;
    const r = runtimeRooms.get(offerData.room);
    incCallName.textContent = `${r?.chat.name || offerData.callerName || 'Şəxs'} zəng edir`;
    incomingCallModal.classList.remove('hidden');
    startRingTone();
  }

  async function startVoiceCall() {
    if (!activeRoomId || !runtimeRooms.has(activeRoomId)) return;
    if (callPc || callRoomId) {
      endCall(true);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof RTCPeerConnection === 'undefined') {
      alert('Bu brauzerdə səsli zəng dəstəklənmir.');
      return;
    }
    const targetRoomId = activeRoomId;
    const targetName = runtimeRooms.get(targetRoomId)?.chat.name || 'Şəxs';
    try {
      stopVoiceRecording(true);
      callLocalStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      callRoomId = targetRoomId;
      callMuted = false;
      btnMuteCall.classList.remove('muted');
      btnMuteCall.textContent = '🔇';
      callBarText.textContent = `📞 ${targetName} • Zəng gedir...`;
      callBar.classList.remove('hidden');

      callPc = createCallPeerConnection(targetRoomId);
      callLocalStream.getTracks().forEach((track) => callPc.addTrack(track, callLocalStream));

      const offer = await callPc.createOffer();
      await callPc.setLocalDescription(offer);
      sendCallSignal({
        type: 'call_offer',
        room: targetRoomId,
        sdp: callPc.localDescription,
        callerName: currentUser?.displayName || 'Şəxs'
      });
    } catch {
      endCall(false);
      alert('Mikrofona icazə verilmədi və ya zəng başladıla bilmədi.');
    }
  }

  async function acceptIncomingCall() {
    if (!pendingCallOffer) return;
    const offerData = pendingCallOffer;
    pendingCallOffer = null;
    stopRingTone();
    incomingCallModal.classList.add('hidden');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof RTCPeerConnection === 'undefined') {
      sendCallSignal({ type: 'call_reject', room: offerData.room });
      pendingIceCandidates = [];
      alert('Bu brauzerdə səsli zəng dəstəklənmir.');
      return;
    }

    try {
      stopVoiceRecording(true);
      if (activeRoomId !== offerData.room && runtimeRooms.has(offerData.room)) {
        openThread(offerData.room);
      }
      callLocalStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      callRoomId = offerData.room;
      callMuted = false;
      btnMuteCall.classList.remove('muted');
      btnMuteCall.textContent = '🔇';
      const targetName = runtimeRooms.get(offerData.room)?.chat.name || offerData.callerName || 'Şəxs';
      callBarText.textContent = `📞 ${targetName} • Qoşulur...`;
      callBar.classList.remove('hidden');

      callPc = createCallPeerConnection(offerData.room);
      callLocalStream.getTracks().forEach((track) => callPc.addTrack(track, callLocalStream));

      await callPc.setRemoteDescription(new RTCSessionDescription(offerData.sdp));
      for (const cand of pendingIceCandidates) {
        if (cand.room === offerData.room) {
          await callPc.addIceCandidate(new RTCIceCandidate(cand.candidate)).catch(() => {});
        }
      }
      pendingIceCandidates = [];

      const answer = await callPc.createAnswer();
      await callPc.setLocalDescription(answer);
      sendCallSignal({
        type: 'call_answer',
        room: offerData.room,
        sdp: callPc.localDescription
      });
    } catch {
      sendCallSignal({ type: 'call_reject', room: offerData.room });
      endCall(false);
      alert('Zəng qəbul edilə bilmədi (mikrofon icazəsini yoxlayın).');
    }
  }

  function rejectIncomingCall() {
    stopRingTone();
    if (pendingCallOffer?.room) {
      sendCallSignal({ type: 'call_reject', room: pendingCallOffer.room });
    }
    pendingCallOffer = null;
    pendingIceCandidates = [];
    incomingCallModal.classList.add('hidden');
  }

  function toggleCallMute() {
    if (!callLocalStream) return;
    callMuted = !callMuted;
    callLocalStream.getAudioTracks().forEach((t) => {
      t.enabled = !callMuted;
    });
    btnMuteCall.classList.toggle('muted', callMuted);
    btnMuteCall.textContent = callMuted ? '🎙️' : '🔇';
  }

  btnCall.addEventListener('click', startVoiceCall);
  btnEndCall.addEventListener('click', () => endCall(true));
  btnMuteCall.addEventListener('click', toggleCallMute);
  btnAcceptCall.addEventListener('click', acceptIncomingCall);
  btnRejectCall.addEventListener('click', rejectIncomingCall);

  btnClearChat.addEventListener('click', () => {
    if (!activeRoomId || !runtimeRooms.has(activeRoomId)) return;
    const r = runtimeRooms.get(activeRoomId);
    r.messages = [];
    saveRoomMessages(r);
    renderActiveMessages();
    renderChatList();
    api(`/api/rooms/${encodeURIComponent(activeRoomId)}/messages`, { method: 'DELETE' }).catch(() => {});
  });

  async function deleteUserRoom(roomId) {
    if (currentUser?.role !== 'admin' || !roomId || !runtimeRooms.has(roomId)) return;
    const r = runtimeRooms.get(roomId);
    try {
      await api(`/api/admin/users/${r.chat.id}`, { method: 'DELETE' });
      const uname = r.chat.username;

      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'leave', room: roomId }));
      }
      localStorage.removeItem(getMsgStorageKey(roomId));
      runtimeRooms.delete(roomId);

      const remainingChats = Array.from(runtimeRooms.values()).map((x) => x.chat);
      const stillHasSameUser = remainingChats.some((c) => c.username === uname);
      if (!stillHasSameUser) {
        const deleted = loadAdminDeleted();
        if (!deleted.includes(uname)) {
          deleted.push(uname);
          localStorage.setItem(STORAGE_ADMIN_DELETED, JSON.stringify(deleted));
        }
        const nextBackup = loadAdminBackup().filter((c) => c.username !== uname);
        localStorage.setItem(STORAGE_ADMIN_BACKUP, JSON.stringify(nextBackup));
      } else {
        localStorage.setItem(STORAGE_ADMIN_BACKUP, JSON.stringify([]));
        saveAdminBackup(remainingChats);
      }
      if (activeRoomId === roomId) {
        backToList();
      } else {
        renderChatList();
      }
      renderSettingsUsersList();
    } catch (err) {
      alert(err.message);
    }
  }

  function renderSettingsUsersList() {
    const isAdmin = currentUser?.role === 'admin';
    adminUsersSection.classList.toggle('hidden', !isAdmin);
    if (!isAdmin) return;

    adminUsersList.innerHTML = '';
    const entries = Array.from(runtimeRooms.values());
    if (entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'modal-hint';
      empty.textContent = 'Hələ heç bir istifadəçi yoxdur.';
      adminUsersList.appendChild(empty);
      return;
    }

    for (const r of entries) {
      const row = document.createElement('div');
      row.className = 'admin-user-row';

      const top = document.createElement('div');
      top.className = 'admin-user-top';
      const label = document.createElement('span');
      label.textContent = `${r.chat.name} (@${r.chat.username})`;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'del-user-btn';
      delBtn.textContent = 'Sil';

      const confirmBox = document.createElement('div');
      confirmBox.className = 'admin-confirm-box hidden';

      const confirmInput = document.createElement('input');
      confirmInput.type = 'text';
      confirmInput.placeholder = `Təsdiq üçün '${r.chat.username}' yazın`;
      confirmInput.autocomplete = 'off';

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'panic-btn';
      confirmBtn.textContent = 'Təsdiqlə';

      delBtn.addEventListener('click', () => {
        confirmBox.classList.toggle('hidden');
        confirmInput.value = '';
        if (!confirmBox.classList.contains('hidden')) confirmInput.focus();
      });

      confirmBtn.addEventListener('click', () => {
        if (confirmInput.value.trim().toLowerCase() !== r.chat.username.toLowerCase()) {
          confirmInput.style.borderColor = '#ff453a';
          return;
        }
        deleteUserRoom(r.chat.roomId);
      });

      top.append(label, delBtn);
      confirmBox.append(confirmInput, confirmBtn);
      row.append(top, confirmBox);
      adminUsersList.appendChild(row);
    }
  }

  btnNewUser.addEventListener('click', () => {
    nuDisplay.value = '';
    nuUsername.value = '';
    nuPassword.value = '';
    nuError.classList.add('hidden');
    newUserModal.classList.remove('hidden');
  });

  btnCancelNu.addEventListener('click', () => {
    newUserModal.classList.add('hidden');
  });

  btnCreateNu.addEventListener('click', async () => {
    nuError.classList.add('hidden');
    try {
      const data = await api('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          displayName: nuDisplay.value.trim(),
          username: nuUsername.value.trim(),
          password: nuPassword.value
        })
      });
      const existing = Array.from(runtimeRooms.values()).map((r) => r.chat);
      const nextChats = [...existing, data.chat];
      const deleted = loadAdminDeleted().filter((u) => u !== data.chat.username);
      localStorage.setItem(STORAGE_ADMIN_DELETED, JSON.stringify(deleted));
      saveAdminBackup(nextChats);
      await syncChats(nextChats);
      newUserModal.classList.add('hidden');
      openThread(data.chat.roomId);
    } catch (err) {
      nuError.textContent = err.message;
      nuError.classList.remove('hidden');
    }
  });

  btnSettings.addEventListener('click', () => {
    inputKeyword.value = secretKeyword;
    chkSound.checked = soundEnabled;
    chkNotify.checked = notifyEnabled;
    updatePushUiStatus();
    renderSettingsUsersList();
    settingsModal.classList.remove('hidden');
  });

  btnEnablePush.addEventListener('click', requestAndSubscribePush);
  btnPushSettings.addEventListener('click', requestAndSubscribePush);

  btnCloseSettings.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });

  btnSaveSettings.addEventListener('click', async () => {
    const newKw = inputKeyword.value.trim().toLowerCase();
    if (newKw.length >= 2) {
      secretKeyword = newKw;
      localStorage.setItem(STORAGE_KEYWORD, newKw);
    }
    soundEnabled = chkSound.checked;
    localStorage.setItem(STORAGE_SOUND, soundEnabled ? '1' : '0');

    notifyEnabled = chkNotify.checked;
    if (notifyEnabled && 'Notification' in window) {
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
      if (Notification.permission === 'granted') {
        await ensurePushSubscribed();
      }
    }
    localStorage.setItem(STORAGE_NOTIFY, notifyEnabled ? '1' : '0');
    updatePushUiStatus();
    settingsModal.classList.add('hidden');
  });

  btnLogout.addEventListener('click', async () => {
    let endpoint = '';
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager?.getSubscription();
        if (sub?.endpoint) endpoint = sub.endpoint;
      }
      await api('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ endpoint })
      });
    } catch {}
    pushSyncedForToken = false;
    authToken = '';
    endCall(true);
    localStorage.removeItem(STORAGE_TOKEN);
    currentUser = null;
    runtimeRooms.clear();
    activeRoomId = null;
    if (ws) ws.close();
    settingsModal.classList.add('hidden');
    showAuthScreen();
  });

  // === WEB PUSH (ARXA FON BİLDİRİŞLƏRİ) ===
  let pushSyncedForToken = false;

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  }

  async function updatePushUiStatus() {
    const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    if (!supported) {
      btnEnablePush.classList.add('hidden');
      btnPushSettings.classList.add('hidden');
      btnTestPush.classList.add('hidden');
      pushStatusText.textContent = 'Bu brauzerdə arxa fon bildirişi dəstəklənmir (iPhone-da Safari → Paylaş → Ana ekrana əlavə et istifadə edin).';
      return;
    }
    const perm = Notification.permission;
    let hasSub = false;
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      hasSub = Boolean(sub && sub.endpoint);
    } catch {}

    const active = perm === 'granted' && hasSub && pushSyncedForToken;
    btnEnablePush.classList.toggle('hidden', active);
    btnPushSettings.classList.toggle('hidden', active);
    btnTestPush.classList.toggle('hidden', !active);

    if (active) {
      pushStatusText.textContent = '✓ Arxa fon bildirişləri aktivdir (brauzer bağlı olanda da gələcək).';
    } else if (perm === 'granted') {
      pushStatusText.textContent = 'İcazə verilib, lakin cihaz hələ serverə bağlanmayıb — yuxarıdakı 🔔 düyməsinə basın.';
    } else if (perm === 'denied') {
      pushStatusText.textContent = 'Bildirişlər brauzerdə bloklanıb. Telefon ayarlarından bu sayta icazə verin.';
    } else {
      pushStatusText.textContent = 'Brauzer bağlı olanda bildiriş almaq üçün yuxarıdakı 🔔 düyməsinə basın.';
    }
  }

  async function ensurePushSubscribed() {
    if (!authToken || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      return { ok: false, error: 'Push dəstəklənmir' };
    }
    try {
      await navigator.serviceWorker.register('/sw.js');
      const reg = await navigator.serviceWorker.ready;
      const { publicKey } = await api('/api/push/public-key');
      const appServerKey = urlBase64ToUint8Array(publicKey);

      let sub = await reg.pushManager.getSubscription();
      if (sub) {
        const existingKey = sub.options?.applicationServerKey;
        if (existingKey) {
          const existingArr = new Uint8Array(existingKey);
          const mismatch =
            existingArr.length !== appServerKey.length ||
            existingArr.some((b, i) => b !== appServerKey[i]);
          if (mismatch) {
            await sub.unsubscribe().catch(() => {});
            sub = null;
          }
        }
      }
      if (!sub) {
        try {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: appServerKey
          });
        } catch (err) {
          if (err && err.name === 'InvalidStateError') {
            const stale = await reg.pushManager.getSubscription();
            if (stale) await stale.unsubscribe().catch(() => {});
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: appServerKey
            });
          } else {
            throw err;
          }
        }
      }
      await api('/api/push/subscribe', {
        method: 'POST',
        body: JSON.stringify({ subscription: sub })
      });
      pushSyncedForToken = true;
      await updatePushUiStatus();
      return { ok: true };
    } catch (err) {
      pushSyncedForToken = false;
      await updatePushUiStatus();
      return { ok: false, error: err?.message || 'Push qoşula bilmədi' };
    }
  }

  async function sendTestPush() {
    btnTestPush.disabled = true;
    pushStatusText.textContent = 'Test bildirişi göndərilir...';
    try {
      const subRes = await ensurePushSubscribed();
      if (!subRes.ok) {
        pushStatusText.textContent = `Xəta: ${subRes.error}`;
        return;
      }
      const res = await api('/api/push/test', { method: 'POST' });
      if (res.ok) {
        pushStatusText.textContent = '✓ Test bildirişi göndərildi! Bir neçə saniyəyə görünməlidir.';
      } else {
        const errTxt = Array.isArray(res.errors) && res.errors.length > 0 ? res.errors[0] : 'Göndərilə bilmədi';
        pushStatusText.textContent = `Bildiriş xətası: ${errTxt}`;
      }
    } catch (err) {
      pushStatusText.textContent = `Xəta: ${err?.message || 'Test uğursuz oldu'}`;
    } finally {
      btnTestPush.disabled = false;
    }
  }

  btnTestPush.addEventListener('click', sendTestPush);

  async function requestAndSubscribePush() {
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      await updatePushUiStatus();
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      const res = await ensurePushSubscribed();
      if (res.ok) {
        pushStatusText.textContent = '✓ Arxa fon bildirişləri aktivləşdirildi!';
        api('/api/push/test', { method: 'POST' }).catch(() => {});
      } else {
        pushStatusText.textContent = `Xəta: ${res.error}`;
      }
    } else {
      await updatePushUiStatus();
    }
  }

  // PWA Service Worker qeydiyyatı (Android quraşdırma və Arxa fon Web Push üçün)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // Arxa planda sessiya aktivdirsə qoşul (mağazada səbət badge-i və Web Push yenilənsin)
  (async () => {
    if (!authToken) return;
    try {
      const me = await api('/api/auth/me');
      currentUser = me.user;
      const mergedChats = await syncAdminBackupIfNeeded(me.chats);
      await syncChats(mergedChats);
      connectWS();
      if (notifyEnabled && 'Notification' in window && Notification.permission === 'granted') {
        ensurePushSubscribed();
      }
    } catch {
      authToken = '';
      localStorage.removeItem(STORAGE_TOKEN);
    }
  })();
})();
