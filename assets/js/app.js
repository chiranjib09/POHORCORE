/* ==========================================================================
   POHORCORE — application shell + shopping logic
   ========================================================================== */
(function () {
  'use strict';

  const P = window.NX_PRODUCTS || [];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const byId = (id) => P.find((p) => p.id === id);
  const money = (n) =>
    '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('ph_' + key);
        if (raw !== null) return JSON.parse(raw);
        const old = localStorage.getItem('nx_' + key);
        if (old !== null) {
          localStorage.setItem('ph_' + key, old);
          localStorage.removeItem('nx_' + key);
          return JSON.parse(old);
        }
        return fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem('ph_' + key, JSON.stringify(value));
      } catch (e) {}
    }
  };

  const STATE = {
    cart: store.get('cart', []),
    wish: store.get('wish', []),
    later: store.get('later', []),
    promo: store.get('promo', null),
    recent: store.get('recent', [])
  };

  const SWATCH = {
    Graphite: '#3a3d40',
    Mist: '#c9d2da',
    Sand: '#d9cfc2',
    Titanium: '#c3c6c9',
    Midnight: '#2b2f33',
    Stone: '#b9b4ac',
    Charcoal: '#2f3235',
    Olive: '#7c8574',
    Silver: '#cfd3d6',
    'Off-white': '#e6e2da'
  };

  const svg = (paths, extra = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${paths}</svg>`;

  const ICON = {
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>'),
    user: svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20Z"/>'),
    bag: svg('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    arrowRight: svg('<path d="M4 12h15M13 6l6 6-6 6"/>'),
    arrowLeft: svg('<path d="M20 12H5M11 6l-6 6 6 6"/>'),
    chevRight: svg('<path d="M9 5l7 7-7 7"/>'),
    chevDown: svg('<path d="M6 9l6 6 6-6"/>'),
    eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    alert: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.3h.01"/>'),
    truck: svg('<path d="M2.5 7.5h11v9h-11z"/><path d="M13.5 11H18l3 3v2.5h-7.5"/><circle cx="6.5" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>'),
    shield: svg('<path d="M12 3l7 3v6c0 4.4-3 7.2-7 9-4-1.8-7-4.6-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4"/>'),
    refresh: svg('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 16"/><path d="M4 20v-4h4"/>'),
    award: svg('<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.8 7.5 21l4.5-2.4L16.5 21l-1-7.2"/>'),
    sparkle: svg('<path d="M12 3v5M12 16v5M4.5 12h5M14.5 12h5"/><path d="M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2"/>'),
    lock: svg('<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    card: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19"/>'),
    zoom: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/>'),
    trash: svg('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
    pin: svg('<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>'),
    mail: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    chat: svg('<path d="M21 12a8 8 0 1 1-3.2-6.4"/><path d="M21 4v5h-5"/><path d="M8 12h8M8 15.5h5"/>'),
    headset: svg('<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.5" y="13" width="4" height="6" rx="1.6"/><rect x="17.5" y="13" width="4" height="6" rx="1.6"/><path d="M20 19v.5a2.5 2.5 0 0 1-2.5 2.5H13"/>'),
    package: svg('<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    instagram: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17 7h.01"/>'),
    x: svg('<path d="M4 4l16 16M20 4L4 20"/>'),
    youtube: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.5 9.5l5 2.5-5 2.5z"/>'),
    linkedin: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V17M8 7.5v.01M12 17v-3.4a2.1 2.1 0 0 1 4.2 0V17"/>'),
    leaf: svg('<path d="M20 4c-8 0-13 3.5-13 9a7 7 0 0 0 7 7c5.5 0 6-7.5 6-16Z"/><path d="M7 20c1.5-5 4.5-8 9-10"/>')
  };
  const icon = (name) => ICON[name] || '';

  const stars = (rating) =>
    `<span class="rating__stars" aria-hidden="true">${Array.from({ length: 5 })
      .map((_, i) => `<svg viewBox="0 0 24 24" class="${i < Math.round(rating) ? '' : 'is-empty'}"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9L12 2.6z"/></svg>`)
      .join('')}</span>`;

  /* ---------- Ticker band ---------- */
  const TICKER_ITEMS = [
    'Free returns for 30 days',
    'Carbon-neutral delivery',
    'Two-year warranty',
    'Built in small runs',
    'Plastic-free packaging',
    'Rated 4.9 by 1,240 owners'
  ];
  function tickerHTML(cls) {
    const items = TICKER_ITEMS.concat(TICKER_ITEMS).map((t) => `<span>${t}</span><i>✦</i>`).join('');
    return `<div class="ticker ${cls || ''}" aria-hidden="true"><div class="ticker__track">${items}</div></div>`;
  }

  /* ---------- Header / footer chrome ---------- */
  function navLink(label, href, current) {
    return `<li class="nav__item"><a class="nav__link ${current ? 'is-current' : ''}" href="${href}">${label}</a></li>`;
  }

  function headerHTML() {
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const cur = (name) => (file === name ? 'is-current' : '');
    return `
    <div class="announce">
      <div class="container announce__inner">
        <div class="announce__msgs">
          <span class="announce__msg">${icon('truck')} Free standard shipping on orders over $150</span>
          <span class="announce__msg">Aura One — save $100 until 24 Dec <a class="announce__link" href="product.html?id=aura-one">Shop the offer</a></span>
        </div>
        <div class="announce__side">
          <span>Technology, Refined.</span>
          <a href="tracking.html">Track order</a>
          <a href="faq.html">Help</a>
        </div>
      </div>
    </div>
    <header class="site-header" id="siteHeader">
      <div class="container header__inner">
        <div class="header__left">
          <button class="icon-btn menu-btn" id="menuOpen" aria-label="Open menu" aria-expanded="false">${icon('menu')}</button>
          <a class="logo" href="index.html" aria-label="POHORCORE home">POHORCORE</a>
        </div>
        <nav class="nav" aria-label="Primary">
          <ul class="nav__list">
            <li class="nav__item has-mega">
              <a class="nav__link ${cur('shop.html')}" href="shop.html" aria-haspopup="true">Shop ${icon('chevDown')}</a>
              <div class="mega" role="menu" aria-label="Shop menu">
                <div>
                  <p class="mega__col-title">Collections</p>
                  <div class="mega__list">
                    <a class="mega__link" href="shop.html" role="menuitem"><strong>All products</strong><span>34 products across 4 categories</span></a>
                    <a class="mega__link" href="shop.html?collection=new" role="menuitem"><strong>New arrivals</strong><span>The latest from the studio</span></a>
                    <a class="mega__link" href="shop.html?collection=bestsellers" role="menuitem"><strong>Best sellers</strong><span>Chosen by our customers</span></a>
                    <a class="mega__link" href="product.html?id=aura-one" role="menuitem"><strong>Aura Series</strong><span>Listening, refined</span></a>
                  </div>
                </div>
                <div>
                  <p class="mega__col-title">Categories</p>
                  <div class="mega__list">
                    <a class="mega__link" href="shop.html?cat=audio" role="menuitem"><strong>Audio</strong><span>Headphones, earbuds, speakers</span></a>
                    <a class="mega__link" href="shop.html?cat=wearables" role="menuitem"><strong>Wearables</strong><span>Watches and health trackers</span></a>
                    <a class="mega__link" href="shop.html?cat=smart-home" role="menuitem"><strong>Smart Home</strong><span>Speakers and room control</span></a>
                    <a class="mega__link" href="shop.html?cat=accessories" role="menuitem"><strong>Accessories</strong><span>Power, input, travel</span></a>
                  </div>
                </div>
                <a class="mega__promo" href="product.html?id=aura-one" style="background-image:url('assets/img/collection.jpg')">
                  <span class="eyebrow">Featured</span>
                  <strong>Aura One</strong>
                  <span class="tiny" style="opacity:.75">Save $100 this week</span>
                </a>
              </div>
            </li>
            ${navLink('Audio', 'shop.html?cat=audio', false)}
            ${navLink('Wearables', 'shop.html?cat=wearables', false)}
            ${navLink('Smart Home', 'shop.html?cat=smart-home', false)}
            ${navLink('Accessories', 'shop.html?cat=accessories', false)}
          </ul>
        </nav>
        <div class="header__actions">
          <button class="icon-btn" id="searchOpen" aria-label="Search products" aria-expanded="false">${icon('search')}</button>
          <a class="icon-btn" href="account.html" aria-label="Your account ${cur('account.html')}">${icon('user')}</a>
          <a class="icon-btn" href="wishlist.html" aria-label="Wishlist">${icon('heart')}<span class="icon-btn__count is-empty" data-wish-count>0</span></a>
          <a class="icon-btn" href="cart.html" aria-label="Shopping bag">${icon('bag')}<span class="icon-btn__count is-empty" data-cart-count>0</span></a>
        </div>
      </div>
    </header>`;
  }

  function footerHTML() {
    return `
    <footer class="site-footer">
      <div class="footer__mark" aria-hidden="true">POHORCORE</div>
      <div class="container">
        <div class="footer__top">
          <div class="footer__brand">
            <a class="logo logo--footer" href="index.html">POHORCORE</a>
            <p>Thoughtfully designed technology for everyday life. Made in small runs, built to last, and supported by people who use the products.</p>
            <div class="footer__socials">
              <a href="#" aria-label="POHORCORE on Instagram">${icon('instagram')}</a>
              <a href="#" aria-label="POHORCORE on X">${icon('x')}</a>
              <a href="#" aria-label="POHORCORE on YouTube">${icon('youtube')}</a>
              <a href="#" aria-label="POHORCORE on LinkedIn">${icon('linkedin')}</a>
            </div>
          </div>
          <div class="footer__col">
            <h5>Shop</h5>
            <ul>
              <li><a href="shop.html">All products</a></li>
              <li><a href="shop.html?cat=audio">Audio</a></li>
              <li><a href="shop.html?cat=wearables">Wearables</a></li>
              <li><a href="shop.html?cat=smart-home">Smart Home</a></li>
              <li><a href="shop.html?cat=accessories">Accessories</a></li>
              <li><a href="shop.html?collection=new">New arrivals</a></li>
            </ul>
          </div>
          <div class="footer__col">
            <h5>Customer service</h5>
            <ul>
              <li><a href="contact.html">Contact us</a></li>
              <li><a href="faq.html">FAQ</a></li>
              <li><a href="tracking.html">Track your order</a></li>
              <li><a href="faq.html#shipping">Shipping &amp; delivery</a></li>
              <li><a href="faq.html#returns">Returns</a></li>
              <li><a href="account.html">Your account</a></li>
            </ul>
          </div>
          <div class="footer__col">
            <h5>About POHORCORE</h5>
            <ul>
              <li><a href="about.html">Our story</a></li>
              <li><a href="about.html#design">Design principles</a></li>
              <li><a href="about.html#sustainability">Sustainability</a></li>
              <li><a href="contact.html">Careers</a></li>
              <li><a href="contact.html">Press</a></li>
              <li><a href="login.html">Sign in</a></li>
            </ul>
          </div>
        </div>
        <div class="footer__mid">
          <div class="footer__news">
            <strong>Stay ahead of what's next.</strong>
            <form class="row gap-8" data-form="newsletter" novalidate>
              <input class="input" type="email" placeholder="Email address" aria-label="Email address" required>
              <button class="btn btn--light btn--sm" type="submit">Subscribe</button>
            </form>
          </div>
          <div class="footer__pay" aria-label="Payment methods">
            <span class="pay-pill">VISA</span>
            <span class="pay-pill">MC</span>
            <span class="pay-pill">AMEX</span>
            <span class="pay-pill">UPI</span>
            <span class="pay-pill">PAYPAL</span>
            <span class="pay-pill">COD</span>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© 2026 POHORCORE. All rights reserved.</span>
          <div class="footer__legal">
            <a href="#">Privacy policy</a>
            <a href="#">Terms of sale</a>
            <a href="#">Accessibility</a>
            <a href="#">Cookie settings</a>
          </div>
          <span>United States · USD $</span>
        </div>
      </div>
    </footer>`;
  }

  const drawerHTML = `
  <div class="drawer-backdrop" id="drawerBackdrop"></div>
  <aside class="drawer" id="mobileDrawer" aria-label="Mobile menu" aria-hidden="true">
    <div class="drawer__head">
      <a class="logo" href="index.html">POHORCORE</a>
      <button class="icon-btn" id="menuClose" aria-label="Close menu">${icon('close')}</button>
    </div>
    <div class="drawer__body">
      <h4>Shop</h4>
      <a class="drawer__link" href="shop.html?cat=audio">Audio ${icon('chevRight')}</a>
      <a class="drawer__link" href="shop.html?cat=wearables">Wearables ${icon('chevRight')}</a>
      <a class="drawer__link" href="shop.html?cat=smart-home">Smart Home ${icon('chevRight')}</a>
      <a class="drawer__link" href="shop.html?cat=accessories">Accessories ${icon('chevRight')}</a>
      <a class="drawer__link" href="shop.html">All products ${icon('chevRight')}</a>
      <h4>Account</h4>
      <a class="drawer__link" href="account.html">My account ${icon('chevRight')}</a>
      <a class="drawer__link" href="wishlist.html">Wishlist ${icon('chevRight')}</a>
      <a class="drawer__link" href="tracking.html">Track order ${icon('chevRight')}</a>
      <a class="drawer__link" href="faq.html">Help &amp; FAQ ${icon('chevRight')}</a>
    </div>
    <div class="drawer__foot">
      <a class="btn btn--primary btn--block" href="cart.html">View shopping bag (<span data-cart-count>0</span>)</a>
      <a class="btn btn--secondary btn--block" href="login.html">Sign in</a>
    </div>
  </aside>`;

  const searchHTML = `
  <div class="overlay-backdrop" id="searchBackdrop"></div>
  <div class="search-overlay" id="searchOverlay" role="dialog" aria-modal="true" aria-label="Search POHORCORE" aria-hidden="true">
    <div class="container search-overlay__inner">
      <button class="icon-btn search-overlay__close" id="searchClose" aria-label="Close search">${icon('close')}</button>
      <form class="search-field" id="searchForm" role="search">
        ${icon('search')}
        <input type="search" id="searchInput" placeholder="Search products, categories or ideas" aria-label="Search" autocomplete="off">
        <button class="btn btn--primary btn--sm" type="submit">Search</button>
      </form>
      <div class="search-grid">
        <div>
          <p class="eyebrow">Popular searches</p>
          <div class="search-list">
            <button data-term="Headphones">Headphones ${icon('chevRight')}</button>
            <button data-term="Wireless earbuds">Wireless earbuds ${icon('chevRight')}</button>
            <button data-term="Smart watch">Smart watch ${icon('chevRight')}</button>
            <button data-term="Home speaker">Home speaker ${icon('chevRight')}</button>
            <button data-term="Charging">Charging ${icon('chevRight')}</button>
          </div>
        </div>
        <div>
          <p class="eyebrow">Recent searches</p>
          <div class="search-list" id="recentSearches"></div>
        </div>
        <div>
          <div class="row between">
            <p class="eyebrow">Suggested for you</p>
            <a class="tiny textlink" href="shop.html">View all</a>
          </div>
          <div class="search-sugs" id="searchSugs"></div>
        </div>
      </div>
    </div>
  </div>`;

  function mountChrome() {
    const head = $('#appHeader');
    const foot = $('#appFooter');
    if (head) head.innerHTML = headerHTML();
    if (foot) foot.innerHTML = footerHTML();
    document.body.insertAdjacentHTML('beforeend', drawerHTML + searchHTML);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="toast-host" id="toastHost" aria-live="polite" aria-atomic="false"></div>' +
        '<div class="modal-backdrop" id="modalBackdrop" role="dialog" aria-modal="true" aria-hidden="true"></div>'
    );
  }

  /* ---------- Counts / wishlist ---------- */
  function refreshCounts() {
    const qty = STATE.cart.reduce((n, i) => n + i.qty, 0);
    $$('[data-cart-count]').forEach((el) => {
      el.textContent = qty;
      el.classList.toggle('is-empty', qty === 0);
    });
    $$('[data-wish-count]').forEach((el) => {
      el.textContent = STATE.wish.length;
      el.classList.toggle('is-empty', STATE.wish.length === 0);
    });
    $$('[data-wish]').forEach((btn) => {
      const on = STATE.wish.includes(btn.dataset.wish);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function saveCart() {
    store.set('cart', STATE.cart);
    refreshCounts();
    document.dispatchEvent(new CustomEvent('nx:cart'));
  }

  function addToCart(id, color, qty = 1) {
    const p = byId(id);
    if (!p) return;
    if (p.stock === 'out') {
      toast({ title: 'Sold out', text: 'This product is not available right now.', type: 'err' });
      return;
    }
    const chosen = color || p.colors[0].name;
    const line = STATE.cart.find((i) => i.id === id && i.color === chosen);
    if (line) line.qty = Math.min(line.qty + qty, 10);
    else STATE.cart.push({ id, color: chosen, qty: Math.min(qty, 10) });
    saveCart();
    toast({
      title: 'Added to your bag',
      text: `${p.name} · ${chosen}`,
      link: 'cart.html',
      linkLabel: 'View bag'
    });
  }

  function toggleWish(id) {
    const i = STATE.wish.indexOf(id);
    const p = byId(id);
    if (i > -1) {
      STATE.wish.splice(i, 1);
      toast({ title: 'Removed from wishlist', text: p ? p.name : '' });
    } else {
      STATE.wish.push(id);
      toast({ title: 'Saved to wishlist', text: p ? p.name + ' · ' + money(p.price) : '', link: 'wishlist.html', linkLabel: 'Open wishlist' });
    }
    store.set('wish', STATE.wish);
    refreshCounts();
    document.dispatchEvent(new CustomEvent('nx:wish'));
  }

  /* ---------- Toast ---------- */
  function toast({ title, text = '', type = 'ok', link = '', linkLabel = '' }) {
    const host = $('#toastHost');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'err' ? ' toast--err' : '');
    el.setAttribute('role', 'status');
    el.innerHTML = `
      <span class="toast__icon">${icon(type === 'err' ? 'alert' : 'check')}</span>
      <div class="toast__body">
        <p class="toast__title">${title}</p>
        ${text ? `<p class="toast__text">${text}</p>` : ''}
        ${link ? `<a class="tiny textlink" style="display:inline-block;margin-top:6px" href="${link}">${linkLabel || 'View'}</a>` : ''}
      </div>
      <button class="toast__close" aria-label="Close notification">${icon('close')}</button>`;
    host.appendChild(el);
    const close = () => {
      el.classList.add('is-out');
      setTimeout(() => el.remove(), 220);
    };
    $('.toast__close', el).addEventListener('click', close);
    setTimeout(close, 4200);
  }

  /* ---------- Quick view ---------- */
  function openQuickView(id) {
    const p = byId(id);
    const bd = $('#modalBackdrop');
    if (!p || !bd) return;
    bd.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="Quick view — ${p.name}">
        <button class="icon-btn modal__close" data-modal-close aria-label="Close quick view">${icon('close')}</button>
        <div class="modal__grid">
          <img src="assets/img/${p.img}" alt="${p.name}">
          <div class="stack gap-16">
            <span class="eyebrow">${p.cat}</span>
            <h3>${p.name}</h3>
            <div class="row gap-12 wrap">
              ${stars(p.rating)}<span class="tiny muted">${p.rating.toFixed(1)} · ${p.reviews} reviews</span>
            </div>
            <div class="price" style="font-size:20px">${money(p.price)}${p.was ? `<span class="price__was">${money(p.was)}</span>` : ''}</div>
            <p class="body-sm">${p.desc}</p>
            <div class="color-opts">
              ${p.colors.map((c, i) => `<button class="color-opt ${i === 0 ? 'is-active' : ''}" data-qv-color="${c.name}"><i style="background:${c.hex}"></i>${c.name}</button>`).join('')}
            </div>
            <div class="row gap-8 wrap">
              <button class="btn btn--primary" data-add="${p.id}" data-color="${p.colors[0].name}" ${p.stock === 'out' ? 'disabled' : ''}>${p.stock === 'out' ? 'Sold out' : 'Add to cart'}</button>
              <a class="btn btn--secondary" href="product.html?id=${p.id}">View details</a>
            </div>
            <p class="legal">Free delivery over $150 · 30-day returns · 2-year warranty</p>
          </div>
        </div>
      </div>`;
    bd.classList.add('is-open');
    bd.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const first = $('.modal__close', bd);
    if (first) first.focus();
  }

  function closeModal() {
    const bd = $('#modalBackdrop');
    if (!bd) return;
    bd.classList.remove('is-open');
    bd.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* ---------- Product card ---------- */
  function productCard(p) {
    const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    const saved = STATE.wish.includes(p.id);
    return `
    <article class="product-card ${p.stock === 'out' ? 'is-out' : ''}">
      <div class="product-card__media">
        <a href="product.html?id=${p.id}" aria-label="View ${p.name}"></a>
        <img src="assets/img/${p.img}" alt="${p.name}" loading="lazy">
        <div class="product-card__badges">
          ${p.was ? `<span class="badge badge--sale">−${off}%</span>` : ''}
          ${p.tags.includes('new') ? '<span class="badge">New</span>' : ''}
          ${p.stock === 'out' ? '<span class="badge badge--muted">Sold out</span>' : ''}
        </div>
        <button class="wish-btn ${saved ? 'is-active' : ''}" data-wish="${p.id}" aria-label="Save ${p.name} to wishlist" aria-pressed="${saved}">${icon('heart')}</button>
        <div class="product-card__actions">
          ${
            p.stock === 'out'
              ? `<button class="btn btn--secondary" disabled>Sold out</button>`
              : `<button class="btn btn--primary" data-add="${p.id}" data-color="${p.colors[0].name}">Add to cart</button>`
          }
          <button class="btn btn--secondary btn--icon" data-quick="${p.id}" aria-label="Quick view ${p.name}">${icon('eye')}</button>
        </div>
      </div>
      <div class="product-card__body">
        <div class="product-card__meta">
          <span class="product-card__cat">${p.cat}</span>
          <span class="rating">${stars(p.rating)}<span class="rating__value">${p.rating.toFixed(1)}</span></span>
        </div>
        <h4 class="product-card__name"><a href="product.html?id=${p.id}">${p.name}</a></h4>
        <span class="product-card__spec">${p.spec}</span>
        <div class="product-card__foot">
          <span class="price">${money(p.price)}${p.was ? `<span class="price__was">${money(p.was)}</span>` : ''}</span>
          <span class="product-card__swatches" aria-hidden="true">
            ${p.colors.map((c) => `<span class="swatch-dot" style="background:${c.hex}" title="${c.name}"></span>`).join('')}
          </span>
        </div>
      </div>
    </article>`;
  }

  /* ---------- Cart helpers ---------- */
  function cartLines() {
    return STATE.cart
      .map((ci) => {
        const p = byId(ci.id);
        return p ? { ...p, color: ci.color, qty: ci.qty } : null;
      })
      .filter(Boolean);
  }

  function totals(lines, method = 'standard') {
    const subtotal = lines.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = STATE.promo ? subtotal * 0.1 : 0;
    const shipping = subtotal === 0 ? 0 : method === 'express' ? 19 : subtotal - discount >= 150 ? 0 : 12;
    const tax = (subtotal - discount) * 0.08;
    return { subtotal, discount, shipping, tax, total: subtotal - discount + shipping + tax };
  }

  function summaryRows(t) {
    return `
      <div class="summary-row"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      ${t.discount ? `<div class="summary-row" style="color:var(--ok)"><span>Discount (POHORCORE10)</span><span>−${money(t.discount)}</span></div>` : ''}
      <div class="summary-row"><span>Shipping</span><span>${t.shipping === 0 ? 'Free' : money(t.shipping)}</span></div>
      <div class="summary-row"><span>Estimated tax</span><span>${money(t.tax)}</span></div>
      <div class="summary-row summary-row--total"><span>Total</span><span>${money(t.total)}</span></div>`;
  }

  /* ---------- Homepage cards: pointer-driven 3D motion ---------- */
  function initCardMotion() {
    const grid = $('#featuredGrid');
    if (!grid) return;
    const cards = $$('.product-card', grid);
    if (!cards.length) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    grid.classList.add('product-grid--3d');
    cards.forEach((c) => c.classList.add('product-card--3d'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const REST = { rx: '0deg', ry: '0deg', px: '0px', py: '0px', gx: '50%', gy: '0%' };
    const set = (card, v) => {
      const media = $('.product-card__media', card);
      if (!media) return;
      card.style.setProperty('--rx', v.rx);
      card.style.setProperty('--ry', v.ry);
      media.style.setProperty('--px', v.px);
      media.style.setProperty('--py', v.py);
      media.style.setProperty('--gx', v.gx);
      media.style.setProperty('--gy', v.gy);
    };

    let frame = 0;
    let point = null;
    let current = null;

    const draw = () => {
      frame = 0;
      if (!point || !current) return;
      const r = current.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = Math.min(1, Math.max(-1, (point.x - r.left) / r.width * 2 - 1));
      const ny = Math.min(1, Math.max(-1, (point.y - r.top) / r.height * 2 - 1));
      set(current, {
        rx: (-ny * 12).toFixed(2) + 'deg',
        ry: (nx * 14).toFixed(2) + 'deg',
        px: (nx * -14).toFixed(2) + 'px',
        py: (ny * -14).toFixed(2) + 'px',
        gx: ((nx + 1) / 2 * 100).toFixed(1) + '%',
        gy: ((ny + 1) / 2 * 100).toFixed(1) + '%'
      });
    };

    grid.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.product-card');
      if (!card) return;
      if (card !== current) {
        if (current) {
          set(current, REST);
          current.classList.remove('is-hot');
        }
        current = card;
        card.classList.add('is-hot');
      }
      point = { x: e.clientX, y: e.clientY };
      grid.classList.add('is-tilt');
      if (!frame) frame = requestAnimationFrame(draw);
    });

    const release = () => {
      point = null;
      grid.classList.remove('is-tilt');
      if (current) {
        set(current, REST);
        current.classList.remove('is-hot');
      }
      current = null;
    };
    grid.addEventListener('pointerleave', release);
    document.addEventListener('scroll', release, { passive: true });
  }

  /* ---------- Homepage: scroll-driven stage ---------- */
  function initStage() {
    const stage = $('#stage');
    if (!stage) return;
    const bar = $('.stage__progress i', stage);
    const rail = $$('.stage__rail li', stage);
    // Keep the stage full-height under the announcement bar and header
    const head = $('#siteHeader');
    const ann = $('.announce');
    const setChrome = () => {
      const h = (head ? head.offsetHeight : 0) + (ann ? ann.offsetHeight : 0);
      if (h > 0) stage.style.setProperty('--chrome-h', h + 'px');
    };
    setChrome();
    window.addEventListener('resize', setChrome);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.style.setProperty('--p', '0.62');
      if (bar) bar.style.transform = 'scaleX(1)';
      rail.forEach((li) => li.classList.add('is-on'));
      return;
    }
    let ticking = false;
    const draw = () => {
      ticking = false;
      const r = stage.getBoundingClientRect();
      const total = Math.max(1, stage.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      stage.style.setProperty('--p', p.toFixed(4));
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const step = Math.min(rail.length - 1, Math.floor(p * rail.length));
      rail.forEach((li, i) => li.classList.toggle('is-on', i === step));
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(draw);
      }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    draw();
  }

  /* ---------- Homepage: worlds list with pointer preview ---------- */
  function initWorlds() {
    const wrap = $('#worlds');
    if (!wrap) return;
    const preview = $('.worlds__preview', wrap);
    const img = preview ? $('img', preview) : null;
    const rows = $$('.worlds__row', wrap);
    if (!preview || !img || !rows.length) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;
    const paint = () => {
      raf = 0;
      cur.x += (target.x - cur.x) * 0.18;
      cur.y += (target.y - cur.y) * 0.18;
      preview.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) rotate(-4deg)`;
      if (Math.abs(target.x - cur.x) > 0.4 || Math.abs(target.y - cur.y) > 0.4) raf = requestAnimationFrame(paint);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const show = (row) => {
      img.src = row.dataset.img;
      preview.classList.add('is-on');
      rows.forEach((r) => r.classList.toggle('is-dim', r !== row));
    };
    const hide = () => {
      preview.classList.remove('is-on');
      rows.forEach((r) => r.classList.remove('is-dim'));
    };
    wrap.addEventListener('pointermove', (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!preview.classList.contains('is-on')) {
        cur.x = e.clientX;
        cur.y = e.clientY;
      } else {
        kick();
      }
    });
    rows.forEach((row) => {
      row.addEventListener('pointerenter', () => show(row));
      row.addEventListener('pointerleave', () => rows.forEach((r) => r.classList.remove('is-dim')));
      row.addEventListener('focus', () => show(row));
      row.addEventListener('blur', hide);
    });
    wrap.addEventListener('pointerleave', hide);
  }

  /* ---------- Homepage: manifesto words light up on scroll ---------- */
  function initManifesto() {
    const sec = $('#manifesto');
    if (!sec) return;
    const text = $('.manifesto__text', sec);
    if (!text) return;
    const words = text.textContent.trim().split(/\s+/);
    text.innerHTML = words.map((w) => `<span>${w}</span>`).join(' ');
    const spans = $$('span', text);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      spans.forEach((s) => s.classList.add('is-lit'));
      return;
    }
    let ticking = false;
    const draw = () => {
      ticking = false;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (vh * 0.62 + r.height * 0.45)));
      const lit = p * (spans.length + 3);
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < lit - 0.5));
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(draw);
      }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    draw();
  }

  /* ---------- Homepage: count-up stats ---------- */
  function initCounters() {
    const els = $$('[data-count]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          const end = Number(el.dataset.count);
          const start = performance.now();
          const dur = 1300;
          const tick = (now) => {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(end * eased));
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.5 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Page: home ---------- */
  function initHome() {
    const grid = $('#featuredGrid');
    if (grid) grid.innerHTML = ['aura-one', 'halo-watch', 'aura-buds', 'tempo-home'].map((id) => productCard(byId(id))).join('');
    initCardMotion();
    initStage();
    initWorlds();
    initManifesto();
    initCounters();
    const newGrid = $('#newGrid');
    if (newGrid) newGrid.innerHTML = ['slate-keyboard', 'aura-one-se', 'rise-stand', 'pulse-portable'].map((id) => productCard(byId(id))).join('');
  }

  /* ---------- Page: shop ---------- */
  function initShop() {
    const grid = $('#shopGrid');
    if (!grid) return;
    const params = new URLSearchParams(location.search);
    const f = { cats: [], min: null, max: null, colors: [], inStock: false, rating: 0 };
    if (params.get('cat')) f.cats = [params.get('cat')];
    if (params.get('collection') === 'new') f.collection = 'new';
    if (params.get('collection') === 'bestsellers') f.collection = 'bestsellers';
    let sort = 'recommended';
    let visible = 6;
    const pageSize = 6;

    const CATS = [
      ['audio', 'Audio'],
      ['wearables', 'Wearables'],
      ['smart-home', 'Smart Home'],
      ['accessories', 'Accessories']
    ];
    const TITLES = { audio: 'Audio', wearables: 'Wearables', 'smart-home': 'Smart Home', accessories: 'Accessories' };
    const COPY = {
      audio: 'Headphones, earbuds and speakers tuned in our Copenhagen studio for long, quiet listening.',
      wearables: 'Quiet watches that show what matters: time, recovery and the next step.',
      'smart-home': 'Sound and control for every room, designed to sit in a home rather than in a gadget shop.',
      accessories: 'The small pieces that finish a desk: power, input and travel.'
    };

    const titleEl = $('#shopTitle');
    const descEl = $('#shopDesc');
    const crumbEl = $('#shopCrumb');
    const countEl = $('#resultCount');
    const filtersEl = $('#filters');
    const chipsEl = $('#activeFilters');
    const sortEl = $('#sortSelect');
    const moreWrap = $('#loadMore');
    const moreBar = $('#loadMoreBar');
    const emptyEl = $('#shopEmpty');
    const moreBtn = $('#loadMoreBtn');
    const moreText = $('#loadMoreText');

    function setHeader() {
      if (f.cats.length === 1) {
        const c = f.cats[0];
        if (titleEl) titleEl.textContent = TITLES[c] || 'Shop';
        if (descEl) descEl.textContent = COPY[c] || '';
        if (crumbEl) crumbEl.textContent = TITLES[c] || 'Shop';
      } else {
        if (titleEl) titleEl.textContent = f.collection === 'new' ? 'New arrivals' : f.collection === 'bestsellers' ? 'Best sellers' : 'All products';
        if (descEl) descEl.textContent =
          f.collection === 'new'
            ? 'The newest additions to the POHORCORE range, released in small runs.'
            : 'Every POHORCORE product, in one place. Filter by category, colour, price and rating.';
        if (crumbEl) crumbEl.textContent = f.collection === 'new' ? 'New arrivals' : 'All products';
      }
      document.title = `${titleEl ? titleEl.textContent : 'Shop'} — POHORCORE`;
    }

    function match(p) {
      if (f.cats.length && !f.cats.includes(p.catSlug)) return false;
      if (f.collection === 'new' && !p.tags.includes('new')) return false;
      if (f.collection === 'bestsellers' && !p.tags.includes('bestseller')) return false;
      if (f.min !== null && p.price < f.min) return false;
      if (f.max !== null && p.price > f.max) return false;
      if (f.colors.length && !p.colors.some((c) => f.colors.includes(c.name))) return false;
      if (f.inStock && p.stock === 'out') return false;
      if (f.rating && p.rating < f.rating) return false;
      return true;
    }

    function sorted(list) {
      const arr = list.slice();
      if (sort === 'price-asc') arr.sort((a, b) => a.price - b.price);
      else if (sort === 'price-desc') arr.sort((a, b) => b.price - a.price);
      else if (sort === 'newest') arr.sort((a, b) => Number(b.tags.includes('new')) - Number(a.tags.includes('new')));
      else if (sort === 'best') arr.sort((a, b) => b.reviews - a.reviews);
      else arr.sort((a, b) => Number(b.tags.includes('bestseller')) - Number(a.tags.includes('bestseller')) || b.rating - a.rating);
      return arr;
    }

    function buildFilters() {
      if (!filtersEl) return;
      const allColors = [];
      P.forEach((p) => p.colors.forEach((c) => { if (!allColors.includes(c.name)) allColors.push(c.name); }));
      filtersEl.innerHTML = `
        <div class="filters__head">
          <h4>Filters</h4>
          <div class="row gap-12">
            <button class="tiny textlink" id="clearFilters">Reset</button>
            <button class="icon-btn" id="filtersClose" aria-label="Close filters" style="display:none">${icon('close')}</button>
          </div>
        </div>
        <div class="filters__group">
          <p class="filters__title">Category</p>
          <div class="filters__list">
            ${CATS.map(([slug, label]) => `<label class="check filter-row"><span>${label}</span><span class="row gap-8"><span class="filter-row__count">${P.filter((p) => p.catSlug === slug).length}</span><input type="checkbox" data-cat="${slug}" ${f.cats.includes(slug) ? 'checked' : ''}></span></label>`).join('')}
          </div>
        </div>
        <div class="filters__group">
          <p class="filters__title">Price</p>
          <div class="price-range">
            <input class="input" type="number" min="0" max="2000" placeholder="Min" id="priceMin" value="${f.min ?? ''}" aria-label="Minimum price">
            <span>to</span>
            <input class="input" type="number" min="0" max="2000" placeholder="Max" id="priceMax" value="${f.max ?? ''}" aria-label="Maximum price">
          </div>
          <button class="tiny textlink" id="priceApply" style="text-align:left">Apply price range</button>
        </div>
        <div class="filters__group">
          <p class="filters__title">Colour</p>
          <div class="swatch-row">
            ${allColors.map((c) => `<button class="swatch-btn ${f.colors.includes(c) ? 'is-active' : ''}" style="background:${SWATCH[c] || '#ccc'}" data-color="${c}" aria-label="${c}" aria-pressed="${f.colors.includes(c)}" title="${c}"></button>`).join('')}
          </div>
        </div>
        <div class="filters__group">
          <p class="filters__title">Availability</p>
          <label class="check"><input type="checkbox" id="inStock" ${f.inStock ? 'checked' : ''}> In stock only</label>
        </div>
        <div class="filters__group">
          <p class="filters__title">Customer rating</p>
          <div class="filters__list">
            ${[4.5, 4, 0].map((r) => `<label class="check" style="align-items:center"><input type="radio" name="rating" value="${r}" ${f.rating === r ? 'checked' : ''}>${r ? `<span class="stars-row">${stars(r)}<span>${r} &amp; up</span></span>` : '<span class="tiny">All ratings</span>'}</label>`).join('')}
          </div>
        </div>`;
      const closeBtn = $('#filtersClose');
      if (closeBtn && window.innerWidth <= 960) closeBtn.style.display = 'inline-flex';
    }

    function chips() {
      if (!chipsEl) return;
      const items = [];
      f.cats.forEach((c) => items.push({ label: TITLES[c] || c, type: 'cat', value: c }));
      f.colors.forEach((c) => items.push({ label: c, type: 'color', value: c }));
      if (f.min !== null || f.max !== null) {
        const label = f.min !== null && f.max !== null ? `$${f.min} – $${f.max}` : f.min !== null ? `$${f.min}+` : `Up to $${f.max}`;
        items.push({ label, type: 'price' });
      }
      if (f.inStock) items.push({ label: 'In stock', type: 'stock' });
      if (f.rating) items.push({ label: `${f.rating}★ & up`, type: 'rating' });
      chipsEl.innerHTML = items.length
        ? `${items.map((i) => `<button class="chip chip--active" data-clear="${i.type}" data-value="${i.value}">${i.label}<span class="chip__x">${icon('close')}</span></button>`).join('')}
           <button class="active-filters__clear" id="clearAll">Clear all filters</button>`
        : '';
    }

    function render() {
      const list = sorted(P.filter(match));
      if (countEl) countEl.textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
      grid.innerHTML = list.slice(0, visible).map(productCard).join('');
      chips();
      if (emptyEl) emptyEl.hidden = list.length !== 0;
      grid.hidden = list.length === 0;
      if (moreWrap) moreWrap.style.display = list.length > visible ? 'flex' : 'none';
      if (moreBar) moreBar.style.width = `${list.length ? Math.min(100, (visible / list.length) * 100) : 0}%`;
      if (moreText) moreText.textContent = `Showing ${Math.min(visible, list.length)} of ${list.length} products`;
      if (moreBtn) moreBtn.disabled = visible >= list.length;
      refreshCounts();
    }

    buildFilters();
    setHeader();
    render();

    filtersEl.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-color]');
      if (sw) {
        const c = sw.dataset.color;
        f.colors = f.colors.includes(c) ? f.colors.filter((x) => x !== c) : f.colors.concat(c);
        visible = pageSize;
        buildFilters();
        render();
      }
      if (e.target.closest('#clearFilters')) resetFilters();
      if (e.target.closest('#filtersClose')) closeFilters();
      if (e.target.closest('#priceApply')) {
        const min = $('#priceMin').value ? Number($('#priceMin').value) : null;
        const max = $('#priceMax').value ? Number($('#priceMax').value) : null;
        f.min = min;
        f.max = max;
        visible = pageSize;
        render();
      }
    });
    filtersEl.addEventListener('change', (e) => {
      const cat = e.target.dataset.cat;
      if (cat) {
        f.cats = e.target.checked ? f.cats.concat(cat) : f.cats.filter((x) => x !== cat);
        visible = pageSize;
        buildFilters();
        render();
      }
      if (e.target.id === 'inStock') {
        f.inStock = e.target.checked;
        visible = pageSize;
        render();
      }
      if (e.target.name === 'rating') {
        f.rating = Number(e.target.value);
        visible = pageSize;
        render();
      }
    });

    if (chipsEl) {
      chipsEl.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-clear]');
        if (chip) {
          const t = chip.dataset.clear;
          if (t === 'cat') f.cats = f.cats.filter((c) => c !== chip.dataset.value);
          if (t === 'color') f.colors = f.colors.filter((c) => c !== chip.dataset.value);
          if (t === 'price') { f.min = null; f.max = null; }
          if (t === 'stock') f.inStock = false;
          if (t === 'rating') f.rating = 0;
          visible = pageSize;
          buildFilters();
          render();
        }
        if (e.target.closest('#clearAll')) resetFilters();
      });
    }

    function resetFilters() {
      f.cats = [];
      f.min = null;
      f.max = null;
      f.colors = [];
      f.inStock = false;
      f.rating = 0;
      visible = pageSize;
      buildFilters();
      render();
    }

    if (sortEl) {
      sortEl.addEventListener('change', () => {
        sort = sortEl.value;
        render();
      });
    }
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        visible += pageSize;
        render();
      });
    }

    const openBtn = $('#filtersOpen');
    const backdrop = $('#drawerBackdrop');
    function openFilters() {
      if (filtersEl) filtersEl.classList.add('is-open');
      if (backdrop) backdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      const c = $('#filtersClose');
      if (c) c.style.display = 'inline-flex';
    }
    function closeFilters() {
      if (filtersEl) filtersEl.classList.remove('is-open');
      if (backdrop && !$('#mobileDrawer.is-open')) backdrop.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    if (openBtn) openBtn.addEventListener('click', openFilters);
    window.addEventListener('resize', () => {
      const c = $('#filtersClose');
      if (c) c.style.display = window.innerWidth <= 960 ? 'inline-flex' : 'none';
      if (window.innerWidth > 960) closeFilters();
    });
  }

  /* ---------- Page: product ---------- */
  function initProduct() {
    const root = $('#pdpRoot');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || 'aura-one';
    const p = byId(id) || P[0];
    document.title = `${p.name} — POHORCORE`;
    const inWish = STATE.wish.includes(p.id);
    const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    const related = P.filter((x) => x.id !== p.id && x.catSlug === p.catSlug).concat(P.filter((x) => x.id !== p.id && x.catSlug !== p.catSlug)).slice(0, 4);
    const stockText = p.stock === 'out' ? 'Sold out — notify me when back' : p.stock === 'low' ? 'Only 3 left in stock' : 'In stock, ships within 24 hours';
    const stockCls = p.stock === 'out' ? 'is-out' : p.stock === 'low' ? 'is-low' : '';

    root.innerHTML = `
      <div class="pdp">
        <div class="container">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a href="index.html">Home</a>${icon('chevRight')}
            <a href="shop.html">Shop</a>${icon('chevRight')}
            <a href="shop.html?cat=${p.catSlug}">${p.cat}</a>${icon('chevRight')}
            <span aria-current="page">${p.name}</span>
          </nav>
          <div class="pdp__top">
            <div class="gallery">
              <div class="gallery__thumbs" role="tablist" aria-label="Product images">
                ${p.gallery.map((g, i) => `<button class="gallery__thumb ${i === 0 ? 'is-active' : ''}" data-shot="${g}" role="tab" aria-selected="${i === 0}" aria-label="Image ${i + 1}"><img src="assets/img/${g}" alt=""></button>`).join('')}
              </div>
              <div class="gallery__main" id="galleryMain">
                <img id="galleryImg" src="assets/img/${p.gallery[0]}" alt="${p.name}">
                <div class="gallery__badges">
                  ${p.was ? `<span class="badge badge--sale">Save $${p.was - p.price}</span>` : ''}
                  ${p.tags.includes('new') ? '<span class="badge">New</span>' : ''}
                </div>
                <span class="gallery__zoom-hint">${icon('zoom')} Hover to zoom</span>
              </div>
            </div>

            <div class="pdp__info">
              <div class="pdp__cat-row">
                <span class="pdp__cat">${p.cat}</span>
                <span class="badge badge--ok">${p.stock === 'out' ? 'Restocking soon' : 'Free delivery over $150'}</span>
              </div>
              <h1>${p.name}</h1>
              <div class="pdp__rating">
                ${stars(p.rating)}
                <span class="rating__value">${p.rating.toFixed(1)}</span>
                <a href="#reviews">${p.reviews} customer reviews</a>
                <span class="tiny muted">· ${p.spec}</span>
              </div>
              <p class="pdp__desc">${p.desc}</p>
              <div class="pdp__price">
                <span class="now">${money(p.price)}</span>
                ${p.was ? `<span class="was">${money(p.was)}</span><span class="save">Save $${p.was - p.price} (${off}%)</span>` : ''}
                <span class="tax">Tax included. Shipping calculated at checkout.</span>
              </div>

              <div class="opt-group">
                <div class="opt-group__head"><span>Colour: <b id="colorName">${p.colors[0].name}</b></span><span class="opt-group__size">${p.colors.length} options</span></div>
                <div class="color-opts" role="radiogroup" aria-label="Choose a colour">
                  ${p.colors.map((c, i) => `<button class="color-opt ${i === 0 ? 'is-active' : ''}" data-color-opt="${c.name}" role="radio" aria-checked="${i === 0}"><i style="background:${c.hex}"></i>${c.name}</button>`).join('')}
                </div>
              </div>

              <div class="stock-line ${stockCls}"><span class="stock-dot"></span><span>${stockText}</span></div>

              <div class="pdp__buy">
                <div class="pdp__buy-row">
                  <div class="qty" data-qty>
                    <button data-qty-step="-1" aria-label="Decrease quantity">${icon('minus')}</button>
                    <input type="number" value="1" min="1" max="10" id="pdpQty" aria-label="Quantity">
                    <button data-qty-step="1" aria-label="Increase quantity">${icon('plus')}</button>
                  </div>
                  <button class="btn btn--primary" id="pdpAdd" ${p.stock === 'out' ? 'disabled' : ''}>${p.stock === 'out' ? 'Sold out' : 'Add to Cart'}</button>
                  <a class="btn btn--secondary" href="checkout.html" id="pdpBuy" aria-disabled="${p.stock === 'out'}">Buy Now</a>
                </div>
                <div class="pdp__buy-links">
                  <button data-wish="${p.id}" class="${inWish ? 'is-active' : ''}" aria-pressed="${inWish}">${icon('heart')} ${inWish ? 'Saved to wishlist' : 'Add to wishlist'}</button>
                  <a href="#compare">${icon('refresh')} Compare models</a>
                  <button onclick="window.print()">${icon('package')} Share</button>
                </div>
              </div>

              <div class="delivery-check" id="deliveryCheck">
                <div class="opt-group__head"><span>Delivery availability</span><span class="opt-group__size">${icon('truck')}</span></div>
                <div class="row">
                  <input class="input" id="pincode" inputmode="numeric" maxlength="6" placeholder="Enter PIN / ZIP code" aria-label="PIN code">
                  <button class="btn btn--secondary" id="checkDelivery">Check</button>
                </div>
                <p class="delivery-check__result">${icon('check')} <span id="deliveryResult">Delivers Tue, 16 Dec to 400001</span></p>
                <p class="legal" style="margin:0">Standard delivery 2–4 days · Express next day</p>
              </div>

              <div class="pdp__perks">
                <div class="perk">${icon('truck')}<div><strong>Free standard shipping</strong><span>On orders over $150. Express available at checkout.</span></div></div>
                <div class="perk">${icon('refresh')}<div><strong>30-day returns</strong><span>Send it back for free within 30 days, in any condition.</span></div></div>
                <div class="perk">${icon('shield')}<div><strong>${p.warranty} warranty</strong><span>Covered by POHORCORE Care, with repairs by our own technicians.</span></div></div>
              </div>
            </div>
          </div>
        </div>

        ${tickerHTML('ticker--slim')}

        <div class="container">
          <div class="pdp__tabs">
            <ul>
              <li><a href="#overview" data-tab="overview" class="is-active">Overview</a></li>
              <li><a href="#features" data-tab="features">Key features</a></li>
              <li><a href="#specs" data-tab="specs">Specifications</a></li>
              <li><a href="#box" data-tab="box">What's in the box</a></li>
              <li><a href="#compare" data-tab="compare">Compare</a></li>
              <li><a href="#reviews" data-tab="reviews">Reviews</a></li>
              <li><a href="#faq" data-tab="faq">FAQ</a></li>
              <li><a href="#related" data-tab="related">Related</a></li>
            </ul>
          </div>

          <section class="pdp-section reveal" id="overview">
            <div class="pdp-section__grid">
              <div><span class="eyebrow">Overview</span><h3 class="mt-8">Designed to disappear into your day.</h3></div>
              <div>
                <p>${p.long}</p>
                <div class="feature-list mt-32" id="features">
                  <div class="feature-item"><span class="feature-item__icon">${icon('sparkle')}</span><h5>Adaptive quiet</h5><p>Noise cancelling adjusts to the room, not to a preset mode.</p></div>
                  <div class="feature-item"><span class="feature-item__icon">${icon('award')}</span><h5>Machined materials</h5><p>Recycled aluminium, knit textile and no visible seams.</p></div>
                  <div class="feature-item"><span class="feature-item__icon">${icon('clock')}</span><h5>${p.battery}</h5><p>Enough for a week of commutes on one charge.</p></div>
                  <div class="feature-item"><span class="feature-item__icon">${icon('refresh')}</span><h5>Made to be repaired</h5><p>Replaceable cushions and a battery service, for years of use.</p></div>
                </div>
              </div>
            </div>
          </section>

          <section class="pdp-section reveal" id="specs">
            <div class="pdp-section__grid">
              <div><span class="eyebrow">Details</span><h3 class="mt-8">Technical specifications</h3><p class="body-sm mt-8">Every number, without the marketing.</p></div>
              <div>
                <table class="spec-table">
                  <tbody>
                    <tr><th scope="row">Model</th><td>${p.name}</td></tr>
                    <tr><th scope="row">Category</th><td>${p.cat}</td></tr>
                    <tr><th scope="row">Connectivity</th><td>${p.connect}</td></tr>
                    <tr><th scope="row">Battery</th><td>${p.battery}</td></tr>
                    <tr><th scope="row">Weight</th><td>${p.weight}</td></tr>
                    <tr><th scope="row">Materials</th><td>Recycled aluminium, knit textile, memory foam</td></tr>
                    <tr><th scope="row">Colours</th><td>${p.colors.map((c) => c.name).join(', ')}</td></tr>
                    <tr><th scope="row">In the app</th><td>EQ, firmware updates, device pairing</td></tr>
                    <tr><th scope="row">Warranty</th><td>${p.warranty}</td></tr>
                    <tr><th scope="row">SKU</th><td>PH-${p.id.toUpperCase()}-${p.colors[0].name.slice(0, 3).toUpperCase()}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section class="pdp-section reveal" id="box">
            <div class="pdp-section__grid">
              <div><span class="eyebrow">Included</span><h3 class="mt-8">What's in the box</h3><p class="body-sm mt-8">Packaging is plastic-free and printed with soy ink.</p></div>
              <div>
                <div class="box-list">
                  <div class="box-item"><i>01</i>${p.name}</div>
                  <div class="box-item"><i>02</i>USB-C charging cable (1.2 m)</div>
                  <div class="box-item"><i>03</i>Travel case in recycled felt</div>
                  <div class="box-item"><i>04</i>Quick-start guide and warranty card</div>
                </div>
                <div class="row gap-24 mt-24 wrap">
                  <span class="row gap-8 tiny muted">${icon('leaf')} Plastic-free packaging</span>
                  <span class="row gap-8 tiny muted">${icon('shield')} ${p.warranty} warranty</span>
                </div>
              </div>
            </div>
          </section>

          <section class="pdp-section reveal" id="compare">
            <div class="pdp-section__grid">
              <div><span class="eyebrow">Compare</span><h3 class="mt-8">Which model fits you?</h3><p class="body-sm mt-8">Aura One is the reference. SE keeps the sound, Buds Pro keeps the pocket.</p></div>
              <div>
                <table class="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Specification</th>
                      <th scope="col"><span class="cmp-head"><img src="assets/img/${p.img}" alt=""><span><strong>${p.name}</strong><span>${money(p.price)}</span></span></span></th>
                      <th scope="col"><span class="cmp-head"><img src="assets/img/headphones.jpg" alt=""><span><strong>Aura One SE</strong><span>$399.00</span></span></span></th>
                      <th scope="col"><span class="cmp-head"><img src="assets/img/earbuds.jpg" alt=""><span><strong>Aura Buds Pro</strong><span>$229.00</span></span></span></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(window.NX_COMPARE ? window.NX_COMPARE.rows : []).map((r) => `<tr class="${r[0] === 'Price' ? 'is-current' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section class="pdp-section reveal" id="reviews">
            <div class="pdp-section__grid">
              <div><span class="eyebrow">Reviews</span><h3 class="mt-8">Customer reviews</h3><p class="body-sm mt-8">${p.reviews} verified reviews. Every review comes from a confirmed order.</p><button class="btn btn--secondary btn--sm mt-16" data-toast="Review form opens here">Write a review</button></div>
              <div class="review-summary">
                <div class="review-score">
                  <span class="review-score__big">${p.rating.toFixed(1)}</span>
                  ${stars(p.rating)}
                  <p class="tiny muted">Based on ${p.reviews} reviews</p>
                  <div class="review-score__bars">
                    ${[[5, 82], [4, 12], [3, 4], [2, 1], [1, 1]].map(([s, pct]) => `<div class="review-bar"><span>${s}★</span><span class="review-bar__track"><i style="width:${pct}%"></i></span><span>${pct}%</span></div>`).join('')}
                  </div>
                </div>
                <div class="reviews-list">
                  ${(window.NX_PDP_REVIEWS || []).map((r) => `
                    <article class="review-item">
                      <div class="review-item__head">
                        <span class="review-item__who"><span class="review-card__avatar">${r.initials}</span><span><strong>${r.name}</strong><span>Verified buyer · ${r.date}</span></span></span>
                        ${stars(r.rating)}
                      </div>
                      <h5 class="review-item__title">${r.title}</h5>
                      <p>${r.body}</p>
                    </article>`).join('')}
                  <button class="btn btn--secondary btn--sm" style="align-self:flex-start;margin-top:16px" data-toast="All ${p.reviews} reviews load here">Read all ${p.reviews} reviews</button>
                </div>
              </div>
            </div>
          </section>

          <section class="pdp-section reveal" id="faq">
            <div class="pdp-section__grid">
              <div><span class="eyebrow">Questions</span><h3 class="mt-8">Frequently asked</h3><p class="body-sm mt-8">Can't find an answer? <a class="textlink" href="contact.html">Talk to support</a>.</p></div>
              <div class="acc">
                ${[
                  ['How long does delivery take?', 'Standard delivery lands in 2–4 working days, and express is next-day for orders placed before 14:00. Both are free over $150.'],
                  ['Can I return it if I do not like it?', 'Yes. You have 30 days from delivery to send it back, even if you have used it. We email a prepaid label.'],
                  ['Is the warranty international?', `The ${p.warranty} warranty applies in every country we ship to. Repairs are handled by POHORCORE technicians.`],
                  ['Does it work with iOS and Android?', 'Yes. The POHORCORE app is available for both, with firmware updates, EQ and device pairing.']
                ].map(([q, a], i) => `
                  <div class="acc__item ${i === 0 ? 'is-open' : ''}">
                    <button class="acc__btn" aria-expanded="${i === 0}"><span>${q}</span><span class="acc__icon"></span></button>
                    <div class="acc__panel"><div><p>${a}</p></div></div>
                  </div>`).join('')}
              </div>
            </div>
          </section>

          <section class="pdp-section reveal" id="related">
            <div class="section-head">
              <div class="section-head__text"><span class="eyebrow">You may also like</span><h2 class="display-caps">Pairs well with ${p.name}</h2></div>
              <a class="link-underline" href="shop.html">Shop all products ${icon('arrowRight')}</a>
            </div>
            <div class="product-grid">${related.map(productCard).join('')}</div>
          </section>
        </div>
      </div>
      <div class="buy-bar">
        <div class="buy-bar__info"><strong>${p.name}</strong><span>${money(p.price)}</span></div>
        <button class="btn btn--primary" id="barAdd" ${p.stock === 'out' ? 'disabled' : ''}>${p.stock === 'out' ? 'Sold out' : 'Add to Cart'}</button>
      </div>`;

    refreshCounts();
    initReveals(root);

    // Gallery
    const main = $('#galleryMain');
    const img = $('#galleryImg');
    root.addEventListener('click', (e) => {
      const thumb = e.target.closest('[data-shot]');
      if (thumb) {
        $$('.gallery__thumb', root).forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        thumb.classList.add('is-active');
        thumb.setAttribute('aria-selected', 'true');
        img.src = 'assets/img/' + thumb.dataset.shot;
        main.classList.remove('is-zoomed');
      }
    });
    if (main) {
      main.addEventListener('mousemove', (e) => {
        if (!main.classList.contains('is-zoomed')) return;
        const r = main.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        img.style.transformOrigin = `${x}% ${y}%`;
      });
      main.addEventListener('mouseenter', () => main.classList.add('is-zoomed'));
      main.addEventListener('mouseleave', () => main.classList.remove('is-zoomed'));
      main.addEventListener('click', () => main.classList.toggle('is-zoomed'));
    }

    // Colour
    root.addEventListener('click', (e) => {
      const c = e.target.closest('[data-color-opt]');
      if (c) {
        $$('[data-color-opt]', root).forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-checked', 'false');
        });
        c.classList.add('is-active');
        c.setAttribute('aria-checked', 'true');
        $('#colorName').textContent = c.dataset.colorOpt;
      }
    });

    const qty = () => Math.max(1, Math.min(10, Number($('#pdpQty').value) || 1));
    const add = () => addToCart(p.id, $('.color-opt.is-active')?.dataset.colorOpt || p.colors[0].name, qty());
    $('#pdpAdd').addEventListener('click', add);
    $('#barAdd').addEventListener('click', add);
    $('#pdpBuy').addEventListener('click', (e) => {
      e.preventDefault();
      if (p.stock === 'out') return;
      addToCart(p.id, $('.color-opt.is-active')?.dataset.colorOpt || p.colors[0].name, qty());
      location.href = 'checkout.html';
    });

    const dc = $('#deliveryCheck');
    const check = $('#checkDelivery');
    if (check) {
      check.addEventListener('click', () => {
        const val = $('#pincode').value.trim();
        if (val.length < 4) {
          $('#pincode').focus();
          toast({ title: 'Enter a valid PIN code', text: 'Use at least 4 digits.', type: 'err' });
          return;
        }
        const d = new Date();
        d.setDate(d.getDate() + 2);
        const formatted = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
        $('#deliveryResult').textContent = `Delivers ${formatted} to ${val} · free standard shipping`;
        dc.classList.add('is-done');
      });
    }

    // Tabs active state
    const tabLinks = $$('.pdp__tabs a', root);
    const sections = tabLinks.map((a) => document.getElementById(a.dataset.tab)).filter(Boolean);
    window.addEventListener('scroll', () => {
      let current = sections[0];
      sections.forEach((s) => {
        if (s.getBoundingClientRect().top <= 140) current = s;
      });
      tabLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.tab === current.id));
    });
  }

  /* ---------- Page: cart ---------- */
  function initCart() {
    const root = $('#cartRoot');
    if (!root) return;
    const render = () => {
      const lines = cartLines();
      if (!lines.length) {
        root.innerHTML = `
          <div class="empty-state" style="margin-block:32px 96px">
            <span class="empty-state__icon">${icon('bag')}</span>
            <h4>Your bag is empty</h4>
            <p>Good things are waiting. Start with the Aura One, or browse the full collection.</p>
            <div class="row gap-12 mt-8 wrap" style="justify-content:center">
              <a class="btn btn--primary" href="shop.html">Continue shopping</a>
              <a class="btn btn--secondary" href="product.html?id=aura-one">Explore Aura One</a>
            </div>
          </div>`;
        return;
      }
      const t = totals(lines);
      const remaining = Math.max(0, 150 - (t.subtotal - t.discount));
      root.innerHTML = `
        <div class="cart-layout">
          <div>
            <div class="row between" style="margin-bottom:8px">
              <p class="body-sm muted" style="margin:0">${lines.reduce((n, i) => n + i.qty, 0)} item${lines.reduce((n, i) => n + i.qty, 0) === 1 ? '' : 's'} in your bag</p>
              <a class="tiny textlink" href="shop.html">Continue shopping</a>
            </div>
            <div class="cart-list">
              ${lines.map((i) => `
                <article class="cart-item" data-line="${i.id}|${i.color}">
                  <a class="cart-item__media" href="product.html?id=${i.id}"><img src="assets/img/${i.img}" alt="${i.name}"></a>
                  <div class="cart-item__body">
                    <span class="cart-item__cat">${i.cat}</span>
                    <h4 class="cart-item__name"><a href="product.html?id=${i.id}">${i.name}</a></h4>
                    <span class="cart-item__variant"><i style="background:${SWATCH[i.color] || '#ccc'}"></i>${i.color} · ${i.spec}</span>
                    <div class="cart-item__controls">
                      <div class="qty qty--sm" data-qty>
                        <button data-cart-step="-1" aria-label="Decrease quantity">${icon('minus')}</button>
                        <input type="number" value="${i.qty}" min="1" max="10" aria-label="Quantity for ${i.name}">
                        <button data-cart-step="1" aria-label="Increase quantity">${icon('plus')}</button>
                      </div>
                      <button class="cart-item__remove" data-cart-remove>Remove</button>
                      <button class="cart-item__save" data-cart-save>Save for later</button>
                    </div>
                  </div>
                  <div class="cart-item__price">
                    <span class="now">${money(i.price * i.qty)}</span>
                    <span class="unit">${money(i.price)} each</span>
                  </div>
                </article>`).join('')}
            </div>
            <div class="mt-24">
              <p class="eyebrow" style="margin-bottom:10px">Recently viewed</p>
              <div class="product-grid product-grid--3">${['aura-one-se', 'rise-stand', 'tempo-home'].map((id) => productCard(byId(id))).join('')}</div>
            </div>
          </div>

          <aside class="summary-card" aria-label="Order summary">
            <h4>Order summary</h4>
            <div class="ship-progress">
              <div class="ship-progress__track"><i style="width:${Math.min(100, ((t.subtotal - t.discount) / 150) * 100)}%"></i></div>
              <p>${remaining > 0 ? `Add ${money(remaining)} more for free standard shipping.` : 'Free standard shipping unlocked.'}</p>
            </div>
            <div class="promo-field">
              <input class="input" id="promoInput" placeholder="Promo code" aria-label="Promo code" value="${STATE.promo ? 'POHORCORE10' : ''}">
              <button class="btn btn--secondary" id="promoApply">Apply</button>
            </div>
            <p class="promo-ok" id="promoOk" style="${STATE.promo ? 'display:flex' : ''}">${icon('check')} Code POHORCORE10 applied: 10% off</p>
            <div class="divider"></div>
            ${summaryRows(t)}
            <p class="summary-note">${icon('lock')} Secure checkout · encrypted payment</p>
            <a class="btn btn--primary btn--block" href="checkout.html">Proceed to checkout ${icon('arrowRight')}</a>
            <div class="pay-icons">
              <span class="pay-pill">VISA</span><span class="pay-pill">MC</span><span class="pay-pill">AMEX</span><span class="pay-pill">UPI</span><span class="pay-pill">PAYPAL</span>
            </div>
          </aside>
        </div>`;
      bind();
    };

    function bind() {
      $$('.cart-item').forEach((row) => {
        const [id, color] = row.dataset.line.split('|');
        const line = STATE.cart.find((i) => i.id === id && i.color === color);
        if (!line) return;
        $$('[data-cart-step]', row).forEach((btn) =>
          btn.addEventListener('click', () => {
            line.qty = Math.max(1, Math.min(10, line.qty + Number(btn.dataset.cartStep)));
            saveCart();
            render();
          })
        );
        const input = $('input', row);
        input.addEventListener('change', () => {
          line.qty = Math.max(1, Math.min(10, Number(input.value) || 1));
          saveCart();
          render();
        });
        $('[data-cart-remove]', row).addEventListener('click', () => {
          STATE.cart = STATE.cart.filter((i) => !(i.id === id && i.color === color));
          saveCart();
          toast({ title: 'Removed from bag' });
          render();
        });
        $('[data-cart-save]', row).addEventListener('click', () => {
          if (!STATE.later.some((i) => i.id === id && i.color === color)) STATE.later.push({ id, color, qty: line.qty });
          store.set('later', STATE.later);
          STATE.cart = STATE.cart.filter((i) => !(i.id === id && i.color === color));
          saveCart();
          toast({ title: 'Saved for later', text: 'Find it under your account.' });
          render();
        });
      });

      const apply = $('#promoApply');
      if (apply) {
        apply.addEventListener('click', () => {
          const v = $('#promoInput').value.trim().toUpperCase();
          if (v === 'POHORCORE10') {
            STATE.promo = 'POHORCORE10';
            store.set('promo', STATE.promo);
            toast({ title: 'Promo code applied', text: '10% off your order.' });
            render();
          } else {
            toast({ title: 'Code not recognised', text: 'Try POHORCORE10 for 10% off.', type: 'err' });
          }
        });
      }
    }

    render();
    document.addEventListener('nx:cart', render);
  }

  /* ---------- Page: checkout ---------- */
  function initCheckout() {
    const panes = $$('.checkout-pane');
    if (!panes.length) return;
    let step = 0;

    const t = totals(cartLines());
    const itemsEl = $('#checkoutItems');
    const lines = cartLines();
    if (itemsEl) {
      itemsEl.innerHTML = lines.length
        ? lines.map((i) => `<div class="order-line"><img src="assets/img/${i.img}" alt=""><div class="order-line__body"><strong>${i.name}</strong><span>${i.color} · Qty ${i.qty}</span></div><span class="order-line__price">${money(i.price * i.qty)}</span></div>`).join('')
        : '<p class="body-sm">Your bag is empty. <a class="textlink" href="shop.html">Continue shopping</a>.</p>';
    }
    const sumEl = $('#checkoutSummary');
    const paintSummary = () => {
      if (!sumEl) return;
      sumEl.innerHTML = `<h4>Order summary</h4><div class="order-lines">${lines.length ? lines.map((i) => `<div class="order-line"><img src="assets/img/${i.img}" alt=""><div class="order-line__body"><strong>${i.name}</strong><span>${i.color} · Qty ${i.qty}</span></div><span class="order-line__price">${money(i.price * i.qty)}</span></div>`).join('') : '<p class="body-sm">No items yet.</p>'}</div>${summaryRows(totals(lines))}<p class="summary-note">${icon('lock')} Payments are encrypted and processed securely.</p>`;
    };
    paintSummary();

    function paintReview() {
      const method = document.querySelector('input[name="delivery"]:checked')?.value || 'standard';
      if ($('#reviewContact')) {
        $('#reviewContact').textContent = `${$('#email')?.value || '—'} · ${$('#phone')?.value || '—'}`;
        $('#reviewAddress').textContent = [$('#fullName')?.value, $('#address')?.value, $('#city')?.value, $('#state')?.value, $('#postal')?.value, $('#country')?.value].filter(Boolean).join(', ') || '—';
        $('#reviewDelivery').textContent = method === 'express' ? 'Express delivery · next working day · $19.00' : 'Standard delivery · 2–4 working days';
        const pay = document.querySelector('input[name="payment"]:checked')?.value || 'card';
        const labels = { card: 'Credit or debit card', upi: 'UPI', netbanking: 'Net banking', wallet: 'Digital wallet', cod: 'Cash on delivery' };
        $('#reviewPayment').textContent = labels[pay] || 'Card';
        const items = $('#reviewItems');
        if (items) {
          items.innerHTML = cartLines().map((i) => `<div class="review-mini"><img src="assets/img/${i.img}" alt=""><div><strong>${i.name}</strong><span>${i.color} · Qty ${i.qty} · ${money(i.price * i.qty)}</span></div></div>`).join('') || '<p class="body-sm">Your bag is empty.</p>';
        }
        const pt = $('#placeTotal');
        if (pt) pt.textContent = money(totals(cartLines(), method).total);
      }
      const eta = $('#etaText');
      if (eta) {
        eta.textContent = method === 'express' ? 'Next working day · arrives Wednesday, 17 December' : 'Tuesday, 16 December – Thursday, 18 December';
      }
    }

    const stepper = $$('.step');
    function paintSteps() {
      stepper.forEach((s, i) => {
        s.classList.toggle('is-active', i === step);
        s.classList.toggle('is-done', i < step);
        const dot = $('.step__dot', s);
        if (dot) dot.innerHTML = i < step ? icon('check') : String(i + 1);
      });
      panes.forEach((p, i) => p.classList.toggle('is-active', i === step));
      if (step === 4) paintReview();
    }

    function validatePane(pane) {
      let ok = true;
      let firstBad = null;
      $$('input[required], select[required]', pane).forEach((input) => {
        if (input.type === 'radio') return;
        const field = input.closest('.field');
        const valid = input.checkValidity();
        if (field) field.classList.toggle('has-error', !valid);
        if (!valid) {
          ok = false;
          if (!firstBad) firstBad = input;
        }
      });
      if (firstBad) firstBad.focus();
      return ok;
    }

    $$('[data-next]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const pane = panes[step];
        delete pane.dataset.focused;
        if (!validatePane(pane)) {
          toast({ title: 'Check your details', text: 'Some fields need attention.', type: 'err' });
          return;
        }
        if (step < panes.length - 1) {
          step += 1;
          paintSteps();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      })
    );
    $$('[data-prev]').forEach((btn) =>
      btn.addEventListener('click', () => {
        step = Math.max(0, step - 1);
        paintSteps();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
    );
    $$('[data-goto]').forEach((btn) =>
      btn.addEventListener('click', () => {
        step = Number(btn.dataset.goto);
        paintSteps();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
    );

    // payment method panels
    $$('input[name="payment"]').forEach((radio) =>
      radio.addEventListener('change', () => {
        $$('.pay-panel').forEach((p) => p.classList.remove('is-open'));
        const panel = document.getElementById('pay-' + radio.value);
        if (panel) panel.classList.add('is-open');
        $$('.radio-card', radio.closest('.radio-list')).forEach((c) => c.classList.toggle('is-checked', $('input', c).checked));
      })
    );
    $$('input[name="delivery"]').forEach((radio) =>
      radio.addEventListener('change', () => {
        $$('.radio-card', radio.closest('.radio-list')).forEach((c) => c.classList.toggle('is-checked', $('input', c).checked));
        paintSummary();
      })
    );

    // live field validation
    $$('.checkout input[required], .checkout select[required]').forEach((input) => {
      input.addEventListener('blur', () => {
        const field = input.closest('.field');
        if (field) field.classList.toggle('has-error', !input.checkValidity());
      });
      input.addEventListener('input', () => {
        const field = input.closest('.field');
        if (field && input.checkValidity()) field.classList.remove('has-error');
      });
    });

    const place = $('#placeOrder');
    if (place) {
      place.addEventListener('click', (e) => {
        e.preventDefault();
        if (!cartLines().length) {
          toast({ title: 'Your bag is empty', text: 'Add a product before you check out.', type: 'err' });
          return;
        }
        const badStep = panes.findIndex((pane) => {
          let ok = true;
          $$('input[required], select[required]', pane).forEach((input) => {
            if (input.type === 'radio') return;
            if (!input.checkValidity()) {
              ok = false;
              const field = input.closest('.field');
              if (field) field.classList.add('has-error');
            }
          });
          return !ok;
        });
        if (badStep > -1) {
          step = badStep;
          paintSteps();
          toast({ title: 'Complete your details', text: 'Check the highlighted fields.', type: 'err' });
          return;
        }
        place.classList.add('is-loading');
        place.disabled = true;
        const method = document.querySelector('input[name="delivery"]:checked')?.value || 'standard';
        const payment = document.querySelector('input[name="payment"]:checked')?.value || 'card';
        const totalsNow = totals(cartLines(), method);
        const order = {
          id: 'PH-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 8999)),
          email: $('#email')?.value || 'you@example.com',
          name: $('#fullName')?.value || 'POHORCORE customer',
          address: [$('#address')?.value, $('#city')?.value, $('#state')?.value, $('#postal')?.value, $('#country')?.value].filter(Boolean).join(', '),
          method,
          payment,
          items: cartLines().map((i) => ({ id: i.id, name: i.name, color: i.color, qty: i.qty, price: i.price, img: i.img })),
          totals: totalsNow,
          date: new Date().toISOString()
        };
        setTimeout(() => {
          store.set('lastOrder', order);
          STATE.cart = [];
          STATE.promo = null;
          store.set('promo', null);
          saveCart();
          location.href = 'order-confirmation.html';
        }, 1400);
      });
    }
    paintSteps();
    const pt0 = $('#placeTotal');
    if (pt0) pt0.textContent = money(t.total);
  }

  /* ---------- Page: confirmation ---------- */
  function initConfirm() {
    const root = $('#confirmRoot');
    if (!root) return;
    const related = $('#confirmRelated');
    if (related) related.innerHTML = ['aura-buds', 'halo-watch', 'tempo-home'].map((id) => productCard(byId(id))).join('');
    const order = store.get('lastOrder', null);
    if (!order) {
      root.innerHTML = `<div class="empty-state" style="margin-block:48px">
        <span class="empty-state__icon">${icon('package')}</span>
        <h4>No recent order found</h4>
        <p>Place an order to see the confirmation. You can still track an earlier order.</p>
        <div class="row gap-12 mt-8 wrap" style="justify-content:center"><a class="btn btn--primary" href="shop.html">Start shopping</a><a class="btn btn--secondary" href="tracking.html">Track an order</a></div>
      </div>`;
      return;
    }
    const eta = new Date();
    eta.setDate(eta.getDate() + (order.method === 'express' ? 1 : 3));
    const etaText = eta.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
    root.innerHTML = `
      <div class="confirm">
        <span class="confirm__icon">${icon('check')}</span>
        <span class="eyebrow">Order confirmed</span>
        <h1>Thank you, ${order.name.split(' ')[0]}.</h1>
        <p>We sent a confirmation to ${order.email}. Your order is being prepared in our studio.</p>
        <div class="confirm__card">
          <div class="confirm__meta">
            <div><span>Order number</span><strong>${order.id}</strong></div>
            <div><span>Estimated delivery</span><strong>${etaText}</strong></div>
            <div><span>Payment</span><strong>${({card:'Card',upi:'UPI',netbanking:'Net banking',wallet:'Digital wallet',cod:'Cash on delivery'}[order.payment] || 'Card')} · ${money(order.totals.total)}</strong></div>
          </div>
          <div class="order-lines">
            ${order.items.map((i) => `<div class="order-line"><img src="assets/img/${i.img}" alt=""><div class="order-line__body"><strong>${i.name}</strong><span>${i.color} · Qty ${i.qty}</span></div><span class="order-line__price">${money(i.price * i.qty)}</span></div>`).join('')}
          </div>
          <div>${summaryRows(order.totals)}</div>
          <div class="divider"></div>
          <div class="row between wrap gap-16">
            <div><span class="tiny muted" style="display:block">Shipping to</span><strong style="font-size:13.5px">${order.name}</strong><p class="body-sm">${order.address}</p></div>
            <div style="text-align:right"><span class="tiny muted" style="display:block">Delivery method</span><strong style="font-size:13.5px">${order.method === 'express' ? 'Express, next day' : 'Standard, 2–4 days'}</strong></div>
          </div>
        </div>
        <div class="confirm__actions">
          <a class="btn btn--primary" href="tracking.html">Track this order ${icon('arrowRight')}</a>
          <a class="btn btn--secondary" href="shop.html">Continue shopping</a>
        </div>
        <p class="legal mt-16">Need help? Email care@pohorcore.com or call +1 415 555 0132, Monday to Saturday.</p>
      </div>`;
  }

  /* ---------- Page: wishlist ---------- */
  function initWishlist() {
    const grid = $('#wishGrid');
    if (!grid) return;
    const render = () => {
      const items = STATE.wish.map(byId).filter(Boolean);
      const emptyEl = $('#wishEmpty');
      if (!items.length) {
        grid.innerHTML = '';
        if (emptyEl) emptyEl.hidden = false;
        return;
      }
      if (emptyEl) emptyEl.hidden = true;
      grid.innerHTML = items.map((p) => `
        <article class="wish-card">
          <div class="wish-card__media">
            <a href="product.html?id=${p.id}"><img src="assets/img/${p.img}" alt="${p.name}"></a>
            <button class="wish-btn is-active wish-card__remove" data-wish="${p.id}" aria-label="Remove ${p.name} from wishlist">${icon('heart')}</button>
          </div>
          <div class="wish-card__body">
            <span class="tiny muted">${p.cat}</span>
            <h4 class="product-card__name">${p.name}</h4>
            <div class="row gap-12 wrap"><span class="rating">${stars(p.rating)}<span class="rating__value">${p.rating.toFixed(1)}</span></span><span class="rating">(${p.reviews})</span></div>
            <div class="price" style="font-size:15px">${money(p.price)}${p.was ? `<span class="price__was">${money(p.was)}</span>` : ''}</div>
            <span class="tiny ${p.stock === 'out' ? '' : 'muted'}">${p.stock === 'out' ? 'Sold out — notify me' : p.stock === 'low' ? 'Only 3 left' : 'In stock'}</span>
          </div>
          ${p.stock === 'out'
            ? '<button class="btn btn--secondary btn--sm btn--block" disabled>Sold out</button>'
            : `<div class="wish-card__actions"><button class="btn btn--primary" data-add="${p.id}" data-color="${p.colors[0].name}">Move to cart</button><a class="btn btn--secondary" href="product.html?id=${p.id}">View</a></div>`}
        </article>`).join('');
    };
    grid.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add]');
      if (!add) return;
      STATE.wish = STATE.wish.filter((id) => id !== add.dataset.add);
      store.set('wish', STATE.wish);
      refreshCounts();
      render();
    });
    render();
    document.addEventListener('nx:wish', render);
  }

  /* ---------- Page: search results ---------- */
  function initSearchPage() {
    const grid = $('#searchResults');
    if (!grid) return;
    const q = (new URLSearchParams(location.search).get('q') || '').trim();
    const title = $('#searchTitle');
    const count = $('#searchCount');
    const empty = $('#searchEmpty');
    const term = q.toLowerCase();
    const results = P.filter((p) => !term || [p.name, p.cat, p.spec, p.desc].join(' ').toLowerCase().includes(term));
    if (title) title.textContent = q ? `Results for “${q}”` : 'Search POHORCORE';
    if (count) count.textContent = `${results.length} product${results.length === 1 ? '' : 's'} found`;
    grid.innerHTML = results.map(productCard).join('');
    if (empty) empty.hidden = results.length !== 0;
    grid.hidden = results.length === 0;
    const input = $('#searchPageInput');
    if (input) {
      input.value = q;
      input.form?.addEventListener('submit', (e) => {
        e.preventDefault();
        location.href = 'search.html?q=' + encodeURIComponent(input.value.trim());
      });
    }
    refreshCounts();
  }

  /* ---------- Page: account ---------- */
  function initAccount() {
    const links = $$('[data-account-tab]');
    if (!links.length) return;
    links.forEach((link) =>
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.dataset.accountTab;
        links.forEach((l) => l.classList.toggle('is-active', l === link));
        $$('.account-pane').forEach((p) => p.classList.toggle('is-active', p.id === 'pane-' + target));
      })
    );
  }

  /* ---------- Page: auth ---------- */
  function initAuth() {
    const tabs = $$('[data-auth-tab]');
    if (!tabs.length) return;
    const nameFields = $$('[data-signup-only]');
    const submit = $('#authSubmit');
    tabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        const mode = tab.dataset.authTab;
        nameFields.forEach((f) => (f.hidden = mode !== 'signup'));
        if (submit) submit.textContent = mode === 'signup' ? 'Create account' : 'Sign in';
        const title = $('#authTitle');
        if (title) title.textContent = mode === 'signup' ? 'Create your account' : 'Welcome back';
      })
    );
    const form = $('#authForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let ok = true;
        $$('input[required]', form).forEach((input) => {
          const field = input.closest('.field');
          const valid = input.checkValidity();
          if (field) field.classList.toggle('has-error', !valid);
          if (!valid && ok) {
            ok = false;
            input.focus();
          }
        });
        if (!ok) return;
        submit.classList.add('is-loading');
        setTimeout(() => {
          location.href = 'account.html';
        }, 900);
      });
    }
  }

  /* ---------- Page: tracking ---------- */
  function initTracking() {
    const form = $('#trackForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#trackNumber');
      if (!input.value.trim()) {
        input.focus();
        toast({ title: 'Enter an order number', text: 'It starts with PH- and is in your confirmation email.', type: 'err' });
        return;
      }
      const result = $('#trackResult');
      if (result) {
        result.hidden = false;
        $('#trackOrderNo').textContent = input.value.trim().toUpperCase();
        result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  /* ---------- Page: FAQ ---------- */
  function initFaq() {
    const input = $('#faqSearch');
    if (!input) return;
    const groups = $$('.faq-group');
    const noRes = $('#faqNoResults');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let total = 0;
      groups.forEach((g) => {
        let shown = 0;
        $$('.acc__item', g).forEach((item) => {
          const hit = !q || item.textContent.toLowerCase().includes(q);
          item.hidden = !hit;
          if (hit) shown += 1;
        });
        g.hidden = shown === 0;
        total += shown;
      });
      if (noRes) noRes.hidden = total !== 0;
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveals(scope) {
    const root = scope || document;
    const els = $$('.reveal', root).filter((el) => !el.classList.contains('is-in'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Shared interactions ---------- */
  function initChrome() {
    // Sticky shadow + hide on scroll down
    const head = $('#siteHeader');
    if (head) {
      let lastY = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        head.classList.toggle('is-scrolled', y > 4);
        head.classList.toggle('is-hidden', y > 460 && y > lastY + 6);
        lastY = y;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // Page scroll progress bar
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    document.body.appendChild(bar);
    const barFill = bar.firstElementChild;
    const onProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    window.addEventListener('scroll', onProgress, { passive: true });
    window.addEventListener('resize', onProgress);
    onProgress();

    // Mega menu
    $$('.nav__item.has-mega').forEach((item) => {
      let timer;
      item.addEventListener('mouseenter', () => {
        clearTimeout(timer);
        item.classList.add('is-open');
      });
      item.addEventListener('mouseleave', () => {
        timer = setTimeout(() => item.classList.remove('is-open'), 140);
      });
      item.addEventListener('focusin', () => item.classList.add('is-open'));
      item.addEventListener('focusout', (e) => {
        if (!item.contains(e.relatedTarget)) item.classList.remove('is-open');
      });
    });

    // Drawer
    const drawer = $('#mobileDrawer');
    const drawerBd = $('#drawerBackdrop');
    const openDrawer = () => {
      drawer?.classList.add('is-open');
      drawer?.setAttribute('aria-hidden', 'false');
      drawerBd?.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      $('#menuOpen')?.setAttribute('aria-expanded', 'true');
    };
    const closeDrawer = () => {
      drawer?.classList.remove('is-open');
      drawer?.setAttribute('aria-hidden', 'true');
      drawerBd?.classList.remove('is-open');
      document.body.style.overflow = '';
      $('#menuOpen')?.setAttribute('aria-expanded', 'false');
    };
    $('#menuOpen')?.addEventListener('click', openDrawer);
    $('#menuClose')?.addEventListener('click', closeDrawer);
    drawerBd?.addEventListener('click', () => {
      closeDrawer();
      $('#filters')?.classList.remove('is-open');
    });

    // Search overlay
    const overlay = $('#searchOverlay');
    const sBackdrop = $('#searchBackdrop');
    const sInput = $('#searchInput');
    const openSearch = () => {
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      sBackdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => sInput.focus(), 220);
    };
    const closeSearch = () => {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      sBackdrop.classList.remove('is-open');
      document.body.style.overflow = '';
    };
    $('#searchOpen')?.addEventListener('click', openSearch);
    $('#searchClose')?.addEventListener('click', closeSearch);
    sBackdrop?.addEventListener('click', closeSearch);

    function renderRecent() {
      const host = $('#recentSearches');
      if (!host) return;
      host.innerHTML = STATE.recent.length
        ? STATE.recent.map((r) => `<button data-term="${r}">${r} ${icon('chevRight')}</button>`).join('') + `<button class="tiny muted" data-clear-recent style="justify-content:flex-start">Clear recent searches</button>`
        : '<p class="tiny muted">Your recent searches will appear here.</p>';
    }
    function renderSuggestions(q) {
      const host = $('#searchSugs');
      if (!host) return;
      const term = q.trim().toLowerCase();
      const list = P.filter((p) => !term || [p.name, p.cat, p.spec].join(' ').toLowerCase().includes(term)).slice(0, 4);
      host.innerHTML = list.length
        ? list.map((p) => `<a class="search-sug" href="product.html?id=${p.id}"><img src="assets/img/${p.img}" alt=""><span><strong>${p.name}</strong><span>${p.cat} · ${p.spec}</span></span><span class="search-sug__price">${money(p.price)}</span></a>`).join('')
        : `<p class="tiny muted" style="padding:12px 0">No products match “${q}”. Try “headphones” or “watch”.</p>`;
    }
    renderRecent();
    renderSuggestions('');

    sInput?.addEventListener('input', () => renderSuggestions(sInput.value));
    overlay?.addEventListener('click', (e) => {
      const termBtn = e.target.closest('[data-term]');
      if (termBtn) {
        sInput.value = termBtn.dataset.term;
        renderSuggestions(termBtn.dataset.term);
        sInput.focus();
      }
      if (e.target.closest('[data-clear-recent]')) {
        STATE.recent = [];
        store.set('recent', STATE.recent);
        renderRecent();
      }
    });

    function runSearch(term) {
      const q = (term || '').trim();
      if (!q) return;
      STATE.recent = [q, ...STATE.recent.filter((r) => r !== q)].slice(0, 4);
      store.set('recent', STATE.recent);
      renderRecent();
      location.href = 'search.html?q=' + encodeURIComponent(q);
    }
    $('#searchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      runSearch(sInput.value);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeSearch();
        closeDrawer();
        $('#filters')?.classList.remove('is-open');
        $('#drawerBackdrop')?.classList.remove('is-open');
        document.body.style.overflow = '';
      }
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        openSearch();
      }
    });

    // Star ratings from data attributes
    $$('[data-stars]').forEach((el) => {
      el.innerHTML = stars(Number(el.dataset.stars));
      el.classList.add('rating__stars');
    });

    // Backdrop / modal close
    $('#modalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop' || e.target.closest('[data-modal-close]')) closeModal();
    });

    // Forms: newsletter, contact, account
    $$('[data-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let ok = true;
        $$('input[required], textarea[required]', form).forEach((input) => {
          const valid = input.checkValidity();
          const field = input.closest('.field');
          if (field) field.classList.toggle('has-error', !valid);
          if (!valid) {
            ok = false;
            if (!form.dataset.focused) {
              form.dataset.focused = '1';
              input.focus();
            }
          }
        });
        if (!ok) {
          toast({ title: 'Check the highlighted fields', text: 'A few details are missing.', type: 'err' });
          return;
        }
        const kind = form.dataset.form;
        if (kind === 'newsletter') {
          toast({ title: 'You are on the list', text: 'Look out for the next POHORCORE note.' });
        } else if (kind === 'contact') {
          toast({ title: 'Message sent', text: 'Our care team replies within four hours.' });
        } else {
          toast({ title: 'Changes saved', text: 'Your account details are up to date.' });
        }
        form.reset();
      });
    });

    // Generic toast trigger
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toast]');
      if (t) toast({ title: t.dataset.toast, text: 'This is a prototype interaction.' });
    });

    // Accordions
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.acc__btn');
      if (!btn) return;
      const item = btn.closest('.acc__item');
      const group = item.parentElement;
      const isOpen = item.classList.contains('is-open');
      $$('.acc__item', group).forEach((i) => {
        i.classList.remove('is-open');
        $('.acc__btn', i)?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    // Quantity steppers (generic)
    document.addEventListener('click', (e) => {
      const step = e.target.closest('[data-qty-step]');
      if (!step) return;
      const wrap = step.closest('[data-qty]');
      const input = $('input', wrap);
      const next = Math.max(1, Math.min(10, Number(input.value) + Number(step.dataset.qtyStep)));
      input.value = next;
      $$('button', wrap).forEach((b) => {
        const v = Number(b.dataset.qtyStep);
        b.disabled = (v < 0 && next <= 1) || (v > 0 && next >= 10);
      });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Global add / wish / quick view
    document.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add]');
      if (add) {
        addToCart(add.dataset.add, add.dataset.color);
        return;
      }
      const wish = e.target.closest('[data-wish]');
      if (wish) {
        toggleWish(wish.dataset.wish);
        return;
      }
      const quick = e.target.closest('[data-quick]');
      if (quick) openQuickView(quick.dataset.quick);
    });

    // Reveal on scroll
    initReveals();

    refreshCounts();
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    mountChrome();
    initChrome();

    const page = document.body.dataset.page;
    const router = {
      home: initHome,
      shop: initShop,
      product: initProduct,
      cart: initCart,
      checkout: initCheckout,
      confirm: initConfirm,
      wishlist: initWishlist,
      search: initSearchPage,
      account: initAccount,
      auth: initAuth,
      tracking: initTracking,
      faq: initFaq
    };
    if (router[page]) router[page]();
  });
})();
