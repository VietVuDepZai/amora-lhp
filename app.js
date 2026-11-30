(function () {
  'use strict';

  const img = (seed) => `https://picsum.photos/seed/${seed}/800/800`;
  const gallery = (seed) => [img(seed), img(`${seed}-2`), img(`${seed}-3`), img(`${seed}-4`)];
  const VND_RATE = 25000;

  const CATEGORY_LABELS = {
    All: 'Tất cả tài nguyên',
    'UI Kits': 'Bộ UI',
    Mockups: 'Mockup',
    Icons: 'Biểu tượng',
    Type: 'Typography',
    Inspiration: 'Cảm hứng'
  };

  const BADGE_LABELS = {
    Bestseller: 'Bán chạy',
    New: 'Mới',
    Pro: 'Pro'
  };

  const categoryLabel = (value) => CATEGORY_LABELS[value] || value;
  const badgeLabel = (value) => BADGE_LABELS[value] || value;

  function makeProduct(id, seed, name, category, price, compare, badge, featured, rating, reviews, stock, description) {
    return {
      id,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category,
      price: Math.round(price * VND_RATE),
      compare_at_price: compare ? Math.round(compare * VND_RATE) : null,
      image_url: img(seed),
      gallery: gallery(seed),
      description,
      badge,
      featured,
      rating,
      reviews,
      stock,
      created_at: `2026-04-${String(30 - Number(id.slice(2))).padStart(2, '0')}T09:00:00.000Z`
    };
  }

  const FALLBACK_PRODUCTS = [
    makeProduct('p-01', 'craftwork-atlas', 'Atlas UI Kit', 'UI Kits', 49, 69, 'Bestseller', true, 4.9, 312, 128, 'Bộ thư viện component chính xác dành cho đội ngũ sản phẩm coi trọng tiểu tiết. 180 layer responsive, token có kiểu và biến thể được ghi chú đầy đủ.'),
    makeProduct('p-02', 'craftwork-monograph', 'Monograph Mockups', 'Mockups', 29, 39, 'New', true, 4.8, 186, 94, 'Mười hai bối cảnh thiết bị biên tập với bóng đổ sạch và màn hình có thể chỉnh sửa, phù hợp để giới thiệu sản phẩm số một cách tiết chế.'),
    makeProduct('p-03', 'craftwork-gridline', 'Gridline Icons', 'Icons', 19, null, '', true, 4.7, 244, 210, 'Bộ 320 biểu tượng hình học trên lưới 24px. Hai độ dày nét, góc căn pixel và cân bằng quang học nhất quán.'),
    makeProduct('p-04', 'craftwork-editorial', 'Editorial Type Pair', 'Type', 39, 49, 'Pro', false, 4.9, 98, 76, 'Cặp font display và text mang tính nhân văn với khoảng cách biên tập chặt chẽ, glyph đa ngôn ngữ và trọng lượng biến thiên.'),
    makeProduct('p-05', 'craftwork-notebook', 'Notebook System', 'UI Kits', 59, null, '', true, 4.6, 157, 61, 'Hệ thống dashboard điềm tĩnh với bảng dày dữ liệu, mẫu bộ lọc và bộ component sáng/tối hoàn chỉnh.'),
    makeProduct('p-06', 'craftwork-studio', 'Studio Scene Mocks', 'Mockups', 35, 45, 'Bestseller', true, 4.8, 203, 88, 'Bố cục studio mềm mại cho thuyết trình thương hiệu: giấy, kính và phần cứng được sắp đặt cân bằng như trong gallery.'),
    makeProduct('p-07', 'craftwork-signal', 'Signal Icon Set', 'Icons', 24, null, '', false, 4.5, 121, 164, 'Bộ biểu tượng giao diện thiết yếu với đầu nét bo tròn và khoảng mở rộng, tối ưu cho kích thước nhỏ và điều hướng dày.'),
    makeProduct('p-08', 'craftwork-formwork', 'Formwork Components', 'UI Kits', 45, 55, 'Pro', false, 4.7, 89, 73, 'Form, trạng thái validation và luồng thanh toán được lắp ghép thành thư viện thực dụng cho giao diện chuyển đổi cao.'),
    makeProduct('p-09', 'craftwork-posters', 'Poster Studies', 'Inspiration', 15, null, '', false, 4.4, 67, 240, 'Kho tham chiếu gồm 60 poster typographic, nghiên cứu màu sắc và thử nghiệm lưới kèm phân tích chi tiết.'),
    makeProduct('p-10', 'craftwork-chrome', 'Chrome Frame Kit', 'Mockups', 32, null, 'New', false, 4.6, 112, 135, 'Khung trình duyệt mảnh và cửa sổ nổi cho ảnh sản phẩm sạch, với chrome có thể chỉnh sửa và xuất nền trong suốt.')
  ];

  const TESTIMONIALS = [
    { name: 'Ava Thompson', role: 'Nhà thiết kế sản phẩm, North Studio', seed: 'craftwork-ava', quote: 'Mật độ thông tin vừa đúng. Tôi có thể đi từ cảm hứng đến một component dùng được chỉ trong một buổi chiều.' },
    { name: 'Noah Vermeer', role: 'Nhà sáng lập, Fieldnotes', seed: 'craftwork-noah', quote: 'Mọi thứ đều được cân nhắc. Kiểu chữ, khoảng cách, từng tiểu tiết — tất cả nâng chuẩn công việc cho khách hàng của chúng tôi.' },
    { name: 'Mia Chen', role: 'Trưởng nhóm thiết kế, Studio Axis', seed: 'craftwork-mia', quote: 'Một danh mục yên tĩnh với gu thẩm mỹ tốt bất thường. Chúng tôi không còn mở hai mươi tab để tìm cảm hứng nữa.' }
  ];

  const CART_KEY = 'craftwork_cart';
  const SESSION_KEY = 'craftwork_session';
  const COOKIE_KEY = 'craftwork_cookies';
  const WISHLIST_KEY = 'zenvora_wishlist';

  const state = {
    products: [],
    categories: [],
    cart: readJSON(CART_KEY, []),
    wishlist: readJSON(WISHLIST_KEY, []),
    session: readJSON(SESSION_KEY, null),
    search: '',
    quantity: 1,
    trackingToken: '',
    trackingSubscription: null,
    trackingSubscriptionToken: '',
    trackingPoll: null,
    trackingRealtimeStatus: '',
    filters: { category: 'All', badge: '', minPrice: '', maxPrice: '', sort: 'newest' }
  };
  const app = document.getElementById('app');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalRoot = document.getElementById('modalRoot');
  const cartBadge = document.getElementById('cartBadge');
  const loginButton = document.getElementById('loginButton');

  function readJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {}
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[character]));
  }

  const currency = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  });

  function money(value) {
    return currency.format(Number(value) || 0);
  }

  function fallbackRequest(path, options) {
    const method = (options.method || 'GET').toUpperCase();
    const url = new URL(path, 'http://local');
    const body = options.body ? JSON.parse(options.body) : {};

    if (method === 'GET' && url.pathname === '/products') {
      let items = [...FALLBACK_PRODUCTS];
      const search = (url.searchParams.get('search') || '').toLowerCase();
      const category = url.searchParams.get('category');
      const maxPrice = Number(url.searchParams.get('max_price')) || Infinity;
      if (search) items = items.filter((item) => `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(search));
      if (category && category !== 'All') items = items.filter((item) => item.category === category);
      items = items.filter((item) => item.price <= maxPrice);
      const sort = url.searchParams.get('sort');
      if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
      else if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
      else if (sort === 'rating') items.sort((a, b) => b.rating - a.rating);
      const limit = Number(url.searchParams.get('limit'));
      if (limit) items = items.slice(0, limit);
      return items;
    }

    if (method === 'GET' && url.pathname === '/categories') {
      return [...new Set(FALLBACK_PRODUCTS.map((item) => item.category))].sort().map((name) => ({ id: name, name }));
    }

    if (method === 'GET' && url.pathname.startsWith('/products/')) {
      return FALLBACK_PRODUCTS.find((item) => item.id === url.pathname.split('/').pop()) || null;
    }

    if (method === 'POST' && url.pathname === '/orders') {
      throw new Error('Cần kết nối máy chủ và cơ sở dữ liệu để lưu đơn hàng.');
    }

    if (method === 'POST' && url.pathname === '/auth/login') {
      const email = String(body.email || '').toLowerCase();
      const admin = email === 'admin@demo.com';
      const valid = admin ? body.password === 'admin123' : body.password === 'demo123';
      if (!admin && !FALLBACK_ACCOUNTS.has(email)) throw new Error('Email hoặc mật khẩu không đúng');
      if (!valid) throw new Error('Email hoặc mật khẩu không đúng');
      const user = {
        id: admin ? 'local-admin' : `local-${email.split('@')[0]}`,
        email,
        name: admin ? 'Demo Admin' : email.split('@')[0],
        role: admin ? 'admin' : 'customer'
      };
      const session = { token: `local_${Date.now().toString(36)}`, user };
      state.session = session;
      writeJSON(SESSION_KEY, session);
      return session;
    }

    if (method === 'GET' && url.pathname === '/auth/me') {
      return state.session?.user || null;
    }

    if (method === 'POST' && url.pathname === '/auth/password') {
      throw new Error('Cần kết nối máy chủ để đổi mật khẩu.');
    }

    if (method === 'POST' && url.pathname === '/auth/logout') {
      state.session = null;
      writeJSON(SESSION_KEY, null);
      return null;
    }

    throw new Error(`Bản demo ngoại tuyến không có endpoint cho ${path}`);
  }

  const FALLBACK_ACCOUNTS = new Set([
    'admin@demo.com',
    'ava@northstudio.co',
    'noah@fieldnotes.io',
    'mia@studioaxis.com',
    'leo@papercut.pt',
    'iris@madebylens.co'
  ]);
  async function refreshSession() {
    if (!state.session?.refresh_token) return false;
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: state.session.refresh_token })
      });
      if (!response.ok) return false;
      const next = await response.json();
      state.session = next;
      writeJSON(SESSION_KEY, next);
      return true;
    } catch (error) {
      return false;
    }
  }

  async function api(path, options, retry) {
    const settings = options || {};
    const headers = Object.assign({}, settings.headers || {});
    if (settings.body) headers['Content-Type'] = 'application/json';
    if (state.session?.token) headers.Authorization = `Bearer ${state.session.token}`;

    if (state.session?.refresh_token && state.session.expires_at) {
      const expiresSoon = state.session.expires_at * 1000 < Date.now() + 60000;
      if (expiresSoon) await refreshSession();
    }

    let response;
    try {
      response = await fetch(`/api${path}`, Object.assign({}, settings, { headers }));
    } catch (error) {
      if ((settings.method || 'GET').toUpperCase() === 'POST' && path === '/orders'
        || path.startsWith('/orders/track/')
        || path === '/settings'
        || path === '/config/public') {
        throw new Error('Không thể kết nối máy chủ. Đơn hàng chưa được lưu, vui lòng thử lại.');
      }
      return fallbackRequest(path, settings);
    }

    if (response.status === 401 && path !== '/auth/login' && retry !== false) {
      const refreshed = await refreshSession();
      if (refreshed) return api(path, options, false);
      state.session = null;
      writeJSON(SESSION_KEY, null);
      updateHeader();
    }

    if (!response.ok) {
      let message = `Yêu cầu thất bại (${response.status})`;
      try {
        const payload = await response.json();
        if (payload.error) message = payload.error;
      } catch (error) {}
      throw new Error(message);
    }

    if (response.status === 204) return null;
    return response.json();
  }

  function currentRoute() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const path = raw.split('?')[0];
    return path.startsWith('/') ? path : `/${path}`;
  }

  function navigate(path, keepScroll) {
    if (location.hash === `#${path}`) renderRoute({ keepScroll });
    else location.hash = `#${path}`;
  }

  function loadProducts() {
    const productsPromise = state.products.length ? Promise.resolve() : api('/products?limit=100')
      .then((items) => { state.products = Array.isArray(items) && items.length ? items : FALLBACK_PRODUCTS; })
      .catch(() => { state.products = FALLBACK_PRODUCTS; });
    return productsPromise.then(() => {
      if (state.categories.length) return;
      return api('/categories')
        .then((items) => { state.categories = Array.isArray(items) ? items : []; })
        .catch(() => { state.categories = []; })
        .then(() => {
          if (!state.categories.length) state.categories = [...new Set(state.products.map((product) => product.category))].sort().map((name) => ({ id: name, name }));
        });
    });
  }

  function maxProductPrice() {
    return state.products.reduce((max, product) => Math.max(max, Number(product.price) || 0), 0);
  }

  function filteredProducts() {
    let items = [...state.products];
    const minPrice = Number(state.filters.minPrice) || 0;
    const maxPrice = state.filters.maxPrice === '' ? Infinity : Number(state.filters.maxPrice);
    if (state.filters.category !== 'All') items = items.filter((item) => item.category === state.filters.category);
    if (state.filters.badge) items = items.filter((item) => item.badge === state.filters.badge);
    if (state.search) {
      const query = state.search.toLowerCase();
      items = items.filter((item) => `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(query));
    }
    if (minPrice > 0 || state.filters.maxPrice !== '') {
      items = items.filter((item) => item.price >= minPrice && item.price <= maxPrice);
    }
    if (state.filters.sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    else if (state.filters.sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    else if (state.filters.sort === 'rating') items.sort((a, b) => b.rating - a.rating);
    else items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return items;
  }

  function productCard(product) {
    const imageUrl = product.image_url || img(product.id);
    return `
      <article class="product-card" data-product-id="${esc(product.id)}">
        <div class="product-card__media">
          <img src="${esc(imageUrl)}" alt="${esc(product.name)}" loading="lazy">
          ${product.badge ? `<span class="product-card__badge">${esc(badgeLabel(product.badge))}</span>` : ''}
          ${Number(product.compare_at_price) > Number(product.price) ? `<span class="product-card__sale">-${Math.round((1 - Number(product.price) / Number(product.compare_at_price)) * 100)}%</span>` : ''}
          <button class="product-card__wish ${state.wishlist.includes(product.id) ? 'is-saved' : ''}" data-wishlist="${esc(product.id)}" type="button" aria-label="${state.wishlist.includes(product.id) ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.6Z"/></svg></button>
        </div>
        <div class="product-card__info">
          <span class="product-card__category">${esc(categoryLabel(product.category))}</span>
          <h3 class="product-card__name">${esc(product.name)}</h3>
          ${Number(product.rating) > 0 ? `<div class="store-product-rating" aria-label="Rating ${esc(product.rating)} out of 5"><span aria-hidden="true">★★★★★</span><b>${esc(product.rating)}</b><small>(${esc(product.reviews || 0)})</small></div>` : ''}
        </div>
        <div class="product-card__footer">
          <div class="price">${money(product.price)}${product.compare_at_price ? `<span class="price__old">${money(product.compare_at_price)}</span>` : ''}</div>
          <button class="btn btn--dark btn--small product-card__add" data-add="${esc(product.id)}" type="button">Thêm vào giỏ</button>
        </div>
      </article>`;
  }

  function renderHome() {
    const products = state.products;
    const newArrivals = [...products].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
    const comboProducts = products.filter((product) => String(product.category || '').trim().toLowerCase() === 'combo');
    const categories = ['All', ...(state.categories.length ? state.categories.map((category) => category.name) : [...new Set(products.map((product) => product.category))])];
    const spotlight = products.find((product) => product.featured) || products[0];
    const categoryIcons = ['M12 3 3 7.5 12 12l9-4.5L12 3Z M3 12l9 5 9-5 M3 16.5l9 5 9-5', 'M5 4h14v16H5z M9 8h6 M9 12h6', 'M4 7h16v12H4z M8 4h8v3'];
    app.innerHTML = `<div class="store-home"><div class="store-container">
      <nav class="store-mobile-category" aria-label="Danh mục sản phẩm">${categories.map((category) => `<button type="button" data-home-category="${esc(category)}">${esc(categoryLabel(category))}</button>`).join('')}</nav><div class="store-hero-row"><aside class="store-categories"><div class="store-categories__title"><span aria-hidden="true">☷</span> Danh mục</div>${categories.filter((category) => category !== 'All').map((category, index) => `<button class="store-category" data-home-category="${esc(category)}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${categoryIcons[index % categoryIcons.length]}"/></svg><span>${esc(categoryLabel(category))}</span><span class="store-category__chev">›</span></button>`).join('')}<button class="store-category" data-home-category="All" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg><span>Xem thêm danh mục</span><span class="store-category__chev">›</span></button></aside>
      <section class="store-hero"><img class="store-hero__image" src="${esc(spotlight?.image_url || '')}" alt="${esc(spotlight?.name || 'Sản phẩm nổi bật')}" fetchpriority="high"><div class="store-hero__copy"><p class="store-eyebrow">Khám phá bộ sưu tập</p><h1>Nâng tầm<br>mỗi ngày</h1><p>Khám phá những sản phẩm được chọn lọc trong danh mục <span data-brand-name>${esc(window.Zenvora?.brandName || 'Zenvora')}</span>.</p><a class="store-shop-now" href="#/products">Mua ngay <span aria-hidden="true">→</span></a></div><div class="store-hero__dots" aria-label="Bộ sưu tập nổi bật"><span></span><span></span><span></span></div></section></div>
      <section class="store-section store-section--combo"><div class="store-section-head"><div><h2>Combo</h2><div class="store-combo-contact" data-combo-contact hidden><p class="store-combo-note">Nếu mua số lượng lớn, nhắn tụi mình qua:</p><div class="store-combo-socials"><a data-social-link="facebook" hidden target="_blank" rel="noopener noreferrer">Facebook</a><a data-social-link="instagram" hidden target="_blank" rel="noopener noreferrer">Instagram</a></div></div></div><button class="store-section-link" type="button" data-home-category="Combo">Xem tất cả →</button></div>${comboProducts.length ? `<div class="product-grid store-product-grid">${comboProducts.slice(0,5).map(productCard).join('')}</div>` : '<p class="caption muted">Hiện chưa có sản phẩm combo.</p>'}</section>
      <section class="store-section"><div class="store-section-head"><h2>New Arrivals</h2><button class="store-section-link" type="button" data-home-badge="New">View All →</button></div><div class="product-grid store-product-grid">${newArrivals.map(productCard).join('')}</div></section>
    </div></div>`;
    window.Zenvora?.applySocialLinks(window.Zenvora.settings);
  }

  function renderListing() {
    const categories = ['All', ...(state.categories.length ? state.categories.map((category) => category.name) : [...new Set(state.products.map((product) => product.category))])];
    const items = filteredProducts();
    const maxPrice = maxProductPrice();

    app.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="breadcrumb">
            <button data-nav="/" type="button">Trang chủ</button>
            <span>/</span>
            <span>Danh mục</span>
          </div>
          <h1 class="page-heading">Danh mục</h1>

          <div class="tabs" role="tablist" aria-label="Danh mục sản phẩm">
            ${categories.map((category) => `<button class="tab ${state.filters.category === category ? 'is-active' : ''}" data-category="${esc(category)}" type="button">${esc(categoryLabel(category))}</button>`).join('')}
          </div>
          <div class="pills">
            <button class="pill-button ${!state.filters.badge ? 'is-active' : ''}" data-badge="" type="button">Tất cả</button>
            <button class="pill-button ${state.filters.badge === 'New' ? 'is-active' : ''}" data-badge="New" type="button">Mới</button>
            <button class="pill-button ${state.filters.badge === 'Bestseller' ? 'is-active' : ''}" data-badge="Bestseller" type="button">Bán chạy</button>
            <button class="pill-button ${state.filters.badge === 'Pro' ? 'is-active' : ''}" data-badge="Pro" type="button">Pro</button>
          </div>

          <div class="catalog-layout">
            <aside class="filter-panel" aria-label="Bộ lọc sản phẩm">
              <div class="card filter-panel__card">
                <button class="filter-panel__head" type="button" id="filterToggle" aria-expanded="true" aria-controls="filterBody">
                  <span class="filter-panel__title">Bộ lọc</span>
                  <span class="filter-panel__chev" aria-hidden="true">▾</span>
                </button>
                <div class="filter-panel__body" id="filterBody">
                  <div class="filter-group">
                    <h3>Danh mục</h3>
                    <div class="filter-options">
                      ${categories.map((category) => `
                        <label class="checkbox-row">
                          <input type="radio" name="category" value="${esc(category)}" ${state.filters.category === category ? 'checked' : ''}>
                          ${esc(categoryLabel(category))}
                        </label>`).join('')}
                    </div>
                  </div>
                  <div class="filter-group">
                    <h3>Khoảng giá</h3>
                    <div class="filter-price-range">
                      <label for="priceMin">Từ</label>
                      <label for="priceMax">Đến</label>
                      <input class="input" id="priceMin" type="number" min="0" step="1" inputmode="numeric" placeholder="0" value="${esc(state.filters.minPrice)}" aria-label="Giá thấp nhất">
                      <input class="input" id="priceMax" type="number" min="0" step="1" inputmode="numeric" placeholder="${maxPrice}" value="${esc(state.filters.maxPrice)}" aria-label="Giá cao nhất">
                    </div>
                    <p class="filter-price-hint">Đơn vị: VNĐ</p>
                  </div>
                  <div class="filter-group">
                    <h3>Nổi bật</h3>
                    <div class="filter-options">
                      ${['New', 'Bestseller', 'Pro'].map((badge) => `
                        <label class="checkbox-row">
                          <input type="radio" name="badge" value="${esc(badge)}" ${state.filters.badge === badge ? 'checked' : ''}>
                          ${esc(badgeLabel(badge))}
                        </label>`).join('')}
                    </div>
                  </div>
                  <button class="btn btn--ghost btn--small btn--block" id="clearFilters" type="button">Xóa bộ lọc</button>
                </div>
              </div>
            </aside>

            <div>
              <div class="catalog-toolbar">
                <span class="muted caption">${items.length} sản phẩm</span>
                <select id="sortSelect" aria-label="Sắp xếp sản phẩm">
                  <option value="newest" ${state.filters.sort === 'newest' ? 'selected' : ''}>Mới nhất</option>
                  <option value="price-asc" ${state.filters.sort === 'price-asc' ? 'selected' : ''}>Giá: thấp đến cao</option>
                  <option value="price-desc" ${state.filters.sort === 'price-desc' ? 'selected' : ''}>Giá: cao đến thấp</option>
                  <option value="rating" ${state.filters.sort === 'rating' ? 'selected' : ''}>Đánh giá cao</option>
                </select>
              </div>
              ${items.length ? `<div class="product-grid">${items.map(productCard).join('')}</div>` : emptyState('Không tìm thấy sản phẩm', 'Sản phẩm này không còn trong danh mục.')}
            </div>
          </div>
        </div>
      </section>`;

    // Mobile: collapse filter by default
    const mq = window.matchMedia('(max-width: 991px)');
    const applyFilterCollapse = () => {
      const body = document.getElementById('filterBody');
      const btn = document.getElementById('filterToggle');
      if (!body || !btn) return;
      if (mq.matches) {
        body.classList.add('is-collapsed');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        body.classList.remove('is-collapsed');
        btn.setAttribute('aria-expanded', 'true');
      }
    };
    applyFilterCollapse();
    mq.addEventListener?.('change', applyFilterCollapse);
  }

  function renderDetail(product) {
    const primaryImage = product.image_url || img(product.id);
    const images = [primaryImage, ...(Array.isArray(product.gallery) ? product.gallery.filter((source) => source && source !== primaryImage) : [])];
    const related = state.products.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 4);
    app.innerHTML = `<section class="section"><div class="container"><div class="breadcrumb"><button data-nav="/" type="button">Khám phá</button><span>/</span><button data-nav="/products" type="button">Cửa hàng</button><span>/</span><span>${esc(product.name)}</span></div><div class="detail-layout"><div><div class="gallery-main"><img id="galleryMain" src="${esc(images[0])}" alt="${esc(product.name)}"></div><div class="gallery-thumbs">${images.map((source,index) => `<button class="thumb ${index===0?'is-active':''}" data-gallery-index="${index}" data-src="${esc(source)}" type="button" aria-label="Xem ảnh ${index+1}"><img src="${esc(source)}" alt=""></button>`).join('')}</div></div><div class="detail-panel"><div><p class="eyebrow">${esc(categoryLabel(product.category))}</p><h1>${esc(product.name)}</h1><div class="detail-panel__price">${money(product.price)}${product.compare_at_price ? `<span class="price__old">${money(product.compare_at_price)}</span>` : ''}</div></div><p class="muted">${esc(product.description)}</p><div class="quantity-wrap"><p class="caption">Số lượng</p><div class="quantity"><button data-detail-qty="dec" type="button" aria-label="Giảm số lượng">−</button><span id="detailQty">${state.quantity}</span><button data-detail-qty="inc" type="button" aria-label="Tăng số lượng">+</button></div></div><div class="detail-panel__actions"><button class="btn btn--primary" data-add="${esc(product.id)}" data-qty="${state.quantity}" type="button">Thêm vào giỏ</button><button class="btn btn--secondary" data-buy-now="${esc(product.id)}" data-qty="${state.quantity}" type="button">Tiếp tục</button></div><p class="caption">Thông tin giao hàng và thanh toán sẽ được xác nhận riêng.</p></div></div>${related.length?`<section class="discover-products"><div class="discover-section-head"><div><p class="discover-kicker">CÙNG DANH MỤC</p><h2>Có thể bạn quan tâm</h2></div></div><div class="product-grid">${related.map(productCard).join('')}</div></section>`:''}</div></section>`;
  }

  function renderCart() {
    if (!state.cart.length) {
      app.innerHTML = `<section class="section"><div class="container"><h1 class="page-heading">Giỏ hàng</h1>${emptyState('Giỏ hàng đang trống', 'Khám phá danh mục để tìm sản phẩm phù hợp.')}</div></section>`;
      return;
    }
    app.innerHTML = `<section class="section"><div class="container"><div class="breadcrumb"><button data-nav="/products" type="button">Cửa hàng</button><span>/</span><span>Giỏ hàng</span></div><h1 class="page-heading">Giỏ hàng</h1><div class="checkout-layout"><div class="card">${state.cart.map((item) => `<div class="line-item"><img class="line-item__image" src="${esc(item.image_url)}" alt=""><div><p class="line-item__name">${esc(item.name)}</p><span class="caption">${money(item.price)} mỗi sản phẩm</span></div><div class="line-item__actions"><div class="quantity"><button data-cart-qty="dec" data-id="${esc(item.id)}" type="button" aria-label="Giảm số lượng">−</button><span>${item.quantity}</span><button data-cart-qty="inc" data-id="${esc(item.id)}" type="button" aria-label="Tăng số lượng">+</button></div><button class="line-item__remove" data-remove="${esc(item.id)}" type="button">Xóa</button></div></div>`).join('')}</div><aside class="card summary-card"><h2 class="section-title section-title--sm">Tóm tắt</h2><div class="summary-row"><span>Tạm tính</span><span>${money(cartTotal())}</span></div><div class="summary-row summary-row--total"><span>Tổng tiền sản phẩm</span><span>${money(cartTotal())}</span></div><p class="caption">Phí giao hàng và phương thức thanh toán chưa được cung cấp.</p><a class="btn btn--primary btn--block" href="#/checkout">Tiếp tục</a><a class="btn btn--ghost btn--block" href="#/products">Tiếp tục khám phá</a></aside></div></div></section>`;
  }

  function renderCheckout() {
    if (!state.cart.length) {
      app.innerHTML = `<section class="section"><div class="container"><h1 class="page-heading">Xác nhận đơn hàng</h1>${emptyState('Chưa có sản phẩm', 'Thêm sản phẩm vào giỏ hàng trước khi tiếp tục.')}</div></section>`;
      return;
    }
    app.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="breadcrumb"><button data-nav="/cart" type="button">Giỏ hàng</button><span>/</span><span>Xác nhận</span></div>
          <h1 class="page-heading">Thông tin đơn hàng</h1>
          <div class="checkout-layout">
            <form class="card" id="checkoutForm">
              <h2 class="section-title section-title--sm">Thông tin người nhận</h2>
              <p class="muted">Nhập địa chỉ giao hàng chi tiết.</p>
              <p class="caption form-required-note"><span class="form-required-mark" aria-hidden="true">*</span> Trường bắt buộc; các mục còn lại không bắt buộc.</p>
              <div class="form-grid">
                <div class="field field--full">
                  <label for="coName">Họ và tên <span class="form-required-mark" aria-hidden="true">*</span></label>
                  <input class="input" id="coName" name="name" autocomplete="name" maxlength="120" required>
                  <small class="caption">Chỉ nhập chữ cái và khoảng trắng.</small>
                </div>
                <div class="field field--full">
                  <label for="coPhone">Số điện thoại <span class="form-required-mark" aria-hidden="true">*</span></label>
                  <input class="input" id="coPhone" name="phone" type="tel" inputmode="numeric" pattern="[0-9]{9,15}" maxlength="15" autocomplete="tel" required>
                  <small class="caption">Nhập từ 9 đến 15 chữ số.</small>
                </div>
                <div class="field field--full">
                  <label for="coEmail">Email <span class="muted">(không bắt buộc)</span></label>
                  <input class="input" id="coEmail" name="email" type="email" maxlength="254" autocomplete="email" placeholder="ban@example.com">
                </div>
                <div class="field field--full">
                  <label for="coAddress">Địa chỉ giao hàng <span class="form-required-mark" aria-hidden="true">*</span></label>
                  <textarea class="input" id="coAddress" name="address" autocomplete="street-address" minlength="5" maxlength="400" rows="2" placeholder="Ví dụ: 12 Nguyễn Huệ, tầng 3, gọi khi đến" required></textarea>
                  <small class="caption">Nhập số nhà, đường, phường/xã và mốc dễ tìm (ít nhất 5 ký tự).</small>
                </div>
                <div class="field field--full">
                  <label for="coNote">Ghi chú cho đơn hàng <span class="muted">(không bắt buộc)</span></label>
                  <textarea class="input" id="coNote" name="note" maxlength="1000" rows="3" placeholder="Nếu bạn đang học tại THPT Chuyên Lê Hồng Phong TPHCM thì đừng quên cho tụi mình biết bạn thuộc lớp nào nhé!"></textarea>
                </div>
              </div>
              <p class="caption">Thanh toán và phí giao hàng sẽ được xác nhận riêng.</p>
            </form>
            <aside class="card summary-card">
              <h2 class="section-title section-title--sm">Đơn hàng</h2>
              ${state.cart.map((item) => `<div class="summary-row"><span>${esc(item.name)} × ${item.quantity}</span><span>${money(item.price * item.quantity)}</span></div>`).join('')}
              <div class="summary-row summary-row--total"><span>Tạm tính</span><span>${money(cartTotal())}</span></div>
              <p class="caption">Tổng tiền chưa bao gồm phí giao hàng.</p>
              <button class="btn btn--primary btn--block" form="checkoutForm" type="submit">Gửi đơn hàng</button>
              <a class="btn btn--ghost btn--block" href="#/cart">Quay lại giỏ hàng</a>
            </aside>
          </div>
        </div>
      </section>`;
  }

  const DELIVERY_LABELS = {
    waiting: 'Chờ nhận đơn',
    accepted: 'Đã nhận',
    scheduled: 'Đã hẹn giao',
    in_transit: 'Đang giao',
    arrived: 'Đã đến',
    delivered: 'Đã giao thành công'
  };

  function formatDeliveryDate(value) {
    if (!value) return 'Chưa hẹn thời gian';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Chưa hẹn thời gian' : new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  }

  function addressMapUrl(value) {
    const address = String(value || '');
    const location = address.match(/Vị trí giao hàng:\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);
    const query = location ? `${location[1]},${location[2]}` : address;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  function renderTrackingPage(order, token, realtimeMessage) {
    const events = order.delivery_events || [];
    const currentStatus = order.delivery_status || 'waiting';
    app.innerHTML = `<section class="section"><div class="container order-tracking"><div class="breadcrumb"><button data-nav="/" type="button">Trang chủ</button><span>/</span><span>Theo dõi đơn hàng</span></div><div class="order-tracking__heading"><div><p class="eyebrow">Mã đơn ${esc(order.id)}</p><h1 class="page-heading">Tiến trình giao hàng</h1></div><span class="delivery-status">${esc(DELIVERY_LABELS[currentStatus] || currentStatus)}</span></div><div class="order-tracking__grid"><section class="card"><h2 class="section-title section-title--sm">Trạng thái đơn hàng</h2><ol class="delivery-timeline">${events.map((event) => `<li class="delivery-timeline__item ${event.delivery_status === currentStatus ? 'is-current' : ''}"><span class="delivery-timeline__dot" aria-hidden="true"></span><div><strong>${esc(DELIVERY_LABELS[event.delivery_status] || event.delivery_status)}</strong><p>${esc(event.actor_name || 'Hệ thống')} · ${esc(formatDeliveryDate(event.created_at))}</p>${event.delivery_status === 'scheduled' && event.estimated_delivery_at ? `<p>Dự kiến: ${esc(formatDeliveryDate(event.estimated_delivery_at))}</p>` : ''}</div></li>`).join('')}</ol><p class="caption order-tracking__realtime" id="trackingRealtimeStatus" role="status">${esc(realtimeMessage || 'Đang kết nối cập nhật trực tiếp…')}</p></section><aside class="card order-tracking__details"><h2 class="section-title section-title--sm">Thông tin giao hàng</h2><dl><dt>Người nhận</dt><dd>${esc(order.customer_name)}</dd><dt>Số điện thoại</dt><dd>${esc(order.customer_phone)}</dd><dt>Địa chỉ</dt><dd>${order.shipping_address ? `<a href="${addressMapUrl(order.shipping_address)}" target="_blank" rel="noopener noreferrer">${esc(order.shipping_address)}</a>` : '—'}</dd><dt>Người phụ trách</dt><dd>${esc(order.assigned_name || 'Đang chờ nhân viên nhận đơn')}</dd><dt>Thời gian dự kiến</dt><dd>${esc(formatDeliveryDate(order.estimated_delivery_at))}</dd></dl>${order.order_note ? `<div class="order-tracking__note"><strong>Ghi chú</strong><p>${esc(order.order_note)}</p></div>` : ''}<h3 class="section-title section-title--sm">Sản phẩm</h3>${(order.items || []).map((item) => `<div class="summary-row"><span>${esc(item.name)} × ${Number(item.quantity) || 0}</span><span>${money(Number(item.price) * Number(item.quantity))}</span></div>`).join('')}<div class="summary-row summary-row--total"><strong>Tổng cộng</strong><strong>${money(order.total)}</strong></div></aside></div><a class="btn btn--secondary" href="#/">Tiếp tục mua sắm</a></div></section>`;
  }

  async function trackingTopic(token) {
    const bytes = new TextEncoder().encode(token);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return `order:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  }

  async function refreshTracking(token) {
    const order = await api(`/orders/track/${encodeURIComponent(token)}`);
    if (state.trackingToken === token) renderTrackingPage(order, token, state.trackingRealtimeStatus);
  }

  async function watchTracking(token) {
    if (state.trackingSubscriptionToken === token && state.trackingSubscription) return;
    if (state.trackingSubscription) state.trackingSubscription.unsubscribe().catch((error) => console.error(error));
    state.trackingSubscription = null;
    state.trackingSubscriptionToken = '';
    if (state.trackingPoll) window.clearInterval(state.trackingPoll);
    state.trackingToken = token;

    try {
      await refreshTracking(token);
      if (state.trackingToken !== token) return;
      const topic = await trackingTopic(token);
      const subscription = await window.Zenvora.subscribeRealtime(topic, 'order.updated', () => {
        refreshTracking(token).catch((error) => console.error('Không thể cập nhật đơn hàng:', error));
      });
      if (state.trackingToken !== token) {
        subscription.unsubscribe().catch((error) => console.error(error));
        return;
      }
      state.trackingSubscription = subscription;
      state.trackingSubscriptionToken = token;
      state.trackingRealtimeStatus = 'Đang nhận cập nhật trực tiếp.';
      const status = document.getElementById('trackingRealtimeStatus');
      if (status) status.textContent = state.trackingRealtimeStatus;
    } catch (error) {
      console.error('Order tracking realtime unavailable:', error);
      if (state.trackingToken !== token) return;
      state.trackingRealtimeStatus = 'Realtime chưa khả dụng; trang sẽ tự kiểm tra cập nhật mỗi 15 giây.';
      const status = document.getElementById('trackingRealtimeStatus');
      if (status) status.textContent = state.trackingRealtimeStatus;
      if (!state.trackingPoll) {
        state.trackingPoll = window.setInterval(() => {
          refreshTracking(token).catch((pollError) => console.error('Không thể làm mới đơn hàng:', pollError));
        }, 15000);
      }
    }
  }

  async function renderTracking(token) {
    if (state.trackingToken !== token) {
      if (state.trackingSubscription) state.trackingSubscription.unsubscribe().catch((error) => console.error(error));
      state.trackingSubscription = null;
      state.trackingSubscriptionToken = '';
      if (state.trackingPoll) window.clearInterval(state.trackingPoll);
      state.trackingPoll = null;
      state.trackingRealtimeStatus = '';
    }
    if (!/^[0-9a-f]{64}$/.test(token)) {
      app.innerHTML = `<section class="section"><div class="container">${emptyState('Liên kết theo dõi không hợp lệ', 'Vui lòng mở lại liên kết theo dõi đơn hàng đã nhận.')}</div></section>`;
      state.trackingToken = '';
      return;
    }
    state.trackingToken = token;
    app.innerHTML = `<section class="section"><div class="container"><div class="store-loading" role="status"><div class="store-loading__spinner" aria-hidden="true"></div><p>Đang tải tiến trình giao hàng…</p></div></div></section>`;
    try {
      const order = await api(`/orders/track/${encodeURIComponent(token)}`);
      if (state.trackingToken !== token) return;
      renderTrackingPage(order, token, state.trackingRealtimeStatus);
      watchTracking(token);
    } catch (error) {
      app.innerHTML = `<section class="section"><div class="container">${emptyState('Không tìm thấy đơn hàng', esc(error.message || 'Liên kết theo dõi không hợp lệ.'))}<a class="btn btn--secondary" href="#/">Về trang chủ</a></div></section>`;
    }
  }

  async function renderRoute(options) {
    const keepScroll = Boolean(options?.keepScroll);
    const path = currentRoute();
    if (!path.startsWith('/track/')) {
      state.trackingToken = '';
      state.trackingSubscriptionToken = '';
      state.trackingRealtimeStatus = '';
      if (state.trackingSubscription) state.trackingSubscription.unsubscribe().catch((error) => console.error(error));
      state.trackingSubscription = null;
      if (state.trackingPoll) window.clearInterval(state.trackingPoll);
      state.trackingPoll = null;
    }
    if (path.startsWith('/track/')) {
      await renderTracking(decodeURIComponent(path.slice('/track/'.length)));
      updateHeader();
      if (!keepScroll) window.scrollTo(0, 0);
      return;
    }
    app.innerHTML = `<section class="store-loading" role="status" aria-live="polite"><div class="store-loading__spinner" aria-hidden="true"></div><div class="store-loading__skeleton" aria-hidden="true"><span></span><span></span><span></span></div><p>Đang tải sản phẩm…</p></section>`;
    await loadProducts();

    if (path === '/' || path === '') renderHome();
    else if (path === '/products') renderListing();
    else if (path.startsWith('/product/')) {
      const id = decodeURIComponent(path.split('/')[2] || '');
      const product = state.products.find((item) => item.id === id);
      if (product) renderDetail(product);
      else app.innerHTML = `<section class="section"><div class="container">${emptyState('Không tìm thấy sản phẩm', 'Sản phẩm này không còn trong danh mục.')}</div></section>`;
    } else if (path === '/cart') renderCart();
    else if (path === '/checkout') renderCheckout();
    else renderHome();

    updateHeader();
    const storeNav = document.getElementById('storeNav');
    if (storeNav?.classList.contains('is-open')) {
      storeNav.classList.remove('is-open');
      document.getElementById('storeMenuButton')?.setAttribute('aria-expanded', 'false');
    }
    document.querySelectorAll('.store-nav__inner a[href^="#/"]').forEach((link) => {
      const destination = link.getAttribute('href')?.replace(/^#/, '') || '/';
      link.classList.toggle('is-current', destination === '/' ? path === '/' : path.startsWith(destination));
    });
    if (!keepScroll) window.scrollTo(0, 0);
  }

  function updateHeader() {
    const count = state.cart.reduce((sum, item) => sum + Number(item.quantity), 0);
    const nextCount = String(count);
    const changed = cartBadge.textContent !== nextCount;
    cartBadge.textContent = nextCount;
    cartBadge.classList.toggle('is-hidden', count === 0);
    if (changed && count > 0) {
      cartBadge.classList.remove('is-bump');
      void cartBadge.offsetWidth;
      cartBadge.classList.add('is-bump');
    }
    const signedIn = Boolean(state.session?.user);
    const label = loginButton.querySelector('[data-account-label]');
    const sub = loginButton.querySelector('[data-account-sub]');
    if (label) label.textContent = signedIn ? state.session.user.name.split(' ')[0] : 'Đăng nhập';
    if (sub) sub.textContent = signedIn ? 'Xem tài khoản' : 'Tài khoản';
    loginButton.setAttribute('aria-label', signedIn ? `Tài khoản của ${state.session.user.name}` : 'Đăng nhập');
    loginButton.classList.remove('is-hidden');
  }

  function saveCart() {
    writeJSON(CART_KEY, state.cart);
    updateHeader();
  }

  function addToCart(id, quantity) {
    const product = state.products.find((item) => item.id === id);
    if (!product) return;
    const amount = Math.max(1, Number(quantity) || 1);
    const existing = state.cart.find((item) => item.id === id);
    if (existing) existing.quantity += amount;
    else state.cart.push({ id, name: product.name, price: product.price, image_url: product.image_url, quantity: amount });
    saveCart();
    showToast(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
  }

  function cartTotal() {
    return state.cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  }

  function emptyState(title, body) {
    return `<div class="empty-state">
      <div class="empty-state__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h16v13H4z"/><path d="M8 7a4 4 0 0 1 8 0"/><path d="M9 13h6"/></svg></div>
      <h3>${esc(title)}</h3>
      <p class="muted">${esc(body)}</p>
      <a class="btn btn--primary" href="#/products">Khám phá sản phẩm</a>
    </div>`;
  }

  function showToast(message, type) {
    document.querySelectorAll('.toast').forEach((item) => item.remove());
    const toast = document.createElement('div');
    toast.className = `toast toast--${type || 'success'}`;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    document.body.appendChild(toast);
    const timer = window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 260);
    }, 2600);
    toast.addEventListener('click', () => {
      window.clearTimeout(timer);
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 260);
    });
  }

  function openModal(content) {
    modalRoot.innerHTML = content;
    modalBackdrop.classList.add('is-open');
    const firstInput = modalRoot.querySelector('input, button');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    modalBackdrop.classList.remove('is-open');
    modalRoot.innerHTML = '';
  }

  function showProModal() {
    openModal(`
      <div class="modal__header">
        <div>
          <h2 class="modal__title">Pro Access</h2>
          <p class="muted caption">Một hội viên. Truy cập sản phẩm cao cấp.</p>
        </div>
        <button class="cookie-banner__close" data-close-modal type="button" aria-label="Đóng">×</button>
      </div>
      <div class="modal__body">
        <p class="muted">Mở khóa bộ kit Pro, giấy phép mở rộng và quyền truy cập sớm mọi sản phẩm mới.</p>
        <div class="card">
          <div class="summary-row summary-row--total"><span>Hội viên năm</span><span>${money(2490000)} / năm</span></div>
        </div>
      </div>
      <div class="modal__footer">
        <button class="btn btn--secondary" data-close-modal type="button">Để sau</button>
        <button class="btn btn--primary" data-close-modal type="button">Mua Pro Access</button>
      </div>`);
  }

  function showAccountModal() {
    if (state.session?.user) {
      const admin = state.session.user.role === 'admin';
      openModal(`
        <div class="modal__header">
          <div>
            <h2 class="modal__title">${esc(state.session.user.name)}</h2>
            <p class="muted caption">${esc(state.session.user.email)}</p>
          </div>
          <button class="cookie-banner__close" data-close-modal type="button" aria-label="Đóng">×</button>
        </div>
        <div class="modal__body">
          ${admin ? '<p class="muted">Bạn đang đăng nhập bằng tài khoản quản trị viên.</p>' : '<p class="muted">Bạn đang đăng nhập bằng tài khoản khách hàng.</p>'}
        </div>
        <div class="modal__footer">
          ${admin ? '<a class="btn btn--secondary" href="admin.html">Mở quản trị</a>' : ''}
          <button class="btn btn--dark" id="logoutButton" type="button">Đăng xuất</button>
        </div>`);
      return;
    }

    openModal(`
      <div class="modal__header">
        <div>
          <h2 class="modal__title">Chào mừng trở lại</h2>
          <p class="muted caption">Đăng nhập vào tài khoản ${esc(window.Zenvora?.brandName || 'Zenvora')} của bạn.</p>
        </div>
        <button class="cookie-banner__close" data-close-modal type="button" aria-label="Đóng">×</button>
      </div>
      <form class="modal__body" id="loginForm">
        <div class="field"><label for="loginEmail">Email</label><input class="input" id="loginEmail" name="email" type="email" placeholder="ban@studio.vn" autocomplete="username" required></div>
        <div class="field"><label for="loginPassword">Mật khẩu</label><input class="input" id="loginPassword" name="password" type="password" placeholder="••••••••" autocomplete="current-password" required></div>
        <p class="caption is-hidden" id="loginError" style="color:var(--color-vermillion)"></p>
        <div class="modal__footer">
          <button class="btn btn--secondary" data-close-modal type="button">Hủy</button>
          <button class="btn btn--dark" type="submit">Đăng nhập</button>
        </div>
      </form>`);
  }

  async function submitLogin(form) {
    const data = new FormData(form);
    const error = document.getElementById('loginError');
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const result = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: data.get('email'), password: data.get('password') })
      });
      state.session = result;
      writeJSON(SESSION_KEY, result);
      updateHeader();
      showAccountModal();
      showToast('Đã đăng nhập', 'success');
    } catch (failure) {
      error.textContent = failure.message;
      error.classList.remove('is-hidden');
      showToast(failure.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch (error) {}
    state.session = null;
    writeJSON(SESSION_KEY, null);
    updateHeader();
    closeModal();
    showToast('Đã đăng xuất', 'success');
  }

  async function submitCheckout(form) {
    const data = new FormData(form);
    const button = document.querySelector('[form="checkoutForm"][type="submit"]');
    const addressDetails = String(data.get('address') || '').trim();
    const email = String(data.get('email') || '').trim();
    if (addressDetails.length < 5) {
      showToast('Hãy nhập địa chỉ giao hàng cụ thể (ít nhất 5 ký tự).', 'error');
      form.elements.address.focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Địa chỉ email không hợp lệ.', 'error');
      form.elements.email.focus();
      return;
    }
    button.disabled = true;
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: state.cart.map((item) => ({ product_id: item.id, quantity: item.quantity })),
          customer: {
            name: data.get('name'),
            phone: data.get('phone'),
            email,
            address: addressDetails,
            note: data.get('note')
          }
        })
      });
      const name = String(data.get('name') || 'bạn').split(' ').pop();
      state.cart = [];
      saveCart();
      openModal(`
        <div class="modal__header">
          <div>
            <p class="eyebrow">Đã xác nhận đơn hàng</p>
            <h2 class="modal__title">Cảm ơn ${esc(name)}.</h2>
          </div>
          <button class="cookie-banner__close" data-close-modal type="button" aria-label="Đóng">×</button>
        </div>
        <div class="modal__body">
          <p class="muted">Đơn hàng <strong>${esc(order.id)}</strong> đã được ghi nhận. Bạn có thể theo dõi trạng thái giao hàng trực tiếp.</p>
          <div class="card"><div class="summary-row summary-row--total"><span>Tổng cộng</span><span>${money(order.total)}</span></div></div>
        </div>
        <div class="modal__footer">
          <a class="btn btn--secondary" href="#/track/${encodeURIComponent(order.tracking_token)}" data-close-modal>Theo dõi đơn hàng</a>
          <a class="btn btn--primary" href="#/" data-close-modal>Tiếp tục mua sắm</a>
        </div>`);
    } catch (failure) {
      showToast(failure.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  document.addEventListener('click', (event) => {
    const close = event.target.closest('[data-close-modal]');
    if (close) closeModal();

    const logoutButton = event.target.closest('#logoutButton');
    if (logoutButton) {
      logout();
      return;
    }

    const nav = event.target.closest('[data-nav]');
    if (nav) {
      navigate(nav.dataset.nav);
      return;
    }

    const add = event.target.closest('[data-add]');
    if (add) {
      addToCart(add.dataset.add, add.dataset.qty || 1);
      return;
    }

    const wishlistItem = event.target.closest('[data-wishlist]');
    if (wishlistItem) {
      const id = wishlistItem.dataset.wishlist;
      state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter((item) => item !== id) : [...state.wishlist, id];
      writeJSON(WISHLIST_KEY, state.wishlist);
      document.querySelectorAll(`[data-wishlist="${CSS.escape(id)}"]`).forEach((button) => {
        const saved = state.wishlist.includes(id);
        button.classList.toggle('is-saved', saved);
        button.setAttribute('aria-label', saved ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích');
      });
      showToast(state.wishlist.includes(id) ? 'Đã lưu vào danh sách yêu thích' : 'Đã bỏ khỏi danh sách yêu thích', 'success');
      return;
    }

    const buy = event.target.closest('[data-buy-now]');
    if (buy) {
      addToCart(buy.dataset.buyNow, buy.dataset.qty || 1);
      navigate('/checkout');
      return;
    }

    const remove = event.target.closest('[data-remove]');
    if (remove) {
      state.cart = state.cart.filter((item) => item.id !== remove.dataset.remove);
      saveCart();
      renderRoute({ keepScroll: true });
      return;
    }

    const cartQty = event.target.closest('[data-cart-qty]');
    if (cartQty) {
      const item = state.cart.find((row) => row.id === cartQty.dataset.id);
      if (item) {
        item.quantity += cartQty.dataset.cartQty === 'inc' ? 1 : -1;
        if (item.quantity < 1) state.cart = state.cart.filter((row) => row.id !== item.id);
        saveCart();
        renderRoute({ keepScroll: true });
      }
      return;
    }

    const detailQty = event.target.closest('[data-detail-qty]');
    if (detailQty) {
      state.quantity += detailQty.dataset.detailQty === 'inc' ? 1 : -1;
      if (state.quantity < 1) state.quantity = 1;
      const label = document.getElementById('detailQty');
      if (label) label.textContent = String(state.quantity);
      document.querySelectorAll('[data-qty]').forEach((button) => { button.dataset.qty = String(state.quantity); });
      const stickyTotal = document.querySelector('.sticky-bar strong');
      const price = state.products.find((item) => currentRoute().includes(item.id));
      if (stickyTotal && price) stickyTotal.textContent = money(price.price * state.quantity);
      return;
    }

    const thumb = event.target.closest('[data-gallery-index]');
    if (thumb) {
      const main = document.getElementById('galleryMain');
      if (main) main.src = thumb.dataset.src;
      document.querySelectorAll('.thumb').forEach((button) => button.classList.toggle('is-active', button === thumb));
      return;
    }

    const homeCategory = event.target.closest('[data-home-category]');
    if (homeCategory) {
      state.filters.category = homeCategory.dataset.homeCategory;
      state.filters.badge = '';
      state.search = '';
      navigate('/products');
      return;
    }

    const homeBadge = event.target.closest('[data-home-badge]');
    if (homeBadge) {
      state.filters.category = 'All';
      state.filters.badge = homeBadge.dataset.homeBadge;
      navigate('/products');
      return;
    }

    const category = event.target.closest('[data-category]');
    if (category) {
      state.filters.category = category.dataset.category;
      renderRoute({ keepScroll: true });
      return;
    }

    const badge = event.target.closest('[data-badge]');
    if (badge) {
      state.filters.badge = badge.dataset.badge;
      renderRoute({ keepScroll: true });
      return;
    }

    const toggle = event.target.closest('#filterToggle');
    if (toggle) {
      const body = document.getElementById('filterBody');
      if (!body) return;
      const collapsed = body.classList.toggle('is-collapsed');
      toggle.setAttribute('aria-expanded', String(!collapsed));
      return;
    }
    const clear = event.target.closest('#clearFilters');
    if (clear) {
      state.filters = { category: 'All', badge: '', minPrice: '', maxPrice: '', sort: 'newest' };
      state.search = '';
      const search = document.getElementById('globalSearch');
      if (search) search.value = '';
      renderRoute({ keepScroll: true });
      return;
    }

    const product = event.target.closest('[data-product-id]');
    if (product) {
      if (modalBackdrop.classList.contains('is-open')) closeModal();
      navigate(`/product/${encodeURIComponent(product.dataset.productId)}`);
    }
  });

  document.addEventListener('change', (event) => {
    if (event.target.name === 'category') {
      state.filters.category = event.target.value;
      renderRoute({ keepScroll: true });
    } else if (event.target.name === 'badge') {
      state.filters.badge = event.target.value;
      renderRoute({ keepScroll: true });
    } else if (event.target.id === 'sortSelect') {
      state.filters.sort = event.target.value;
      renderRoute({ keepScroll: true });
    } else if (event.target.id === 'priceMin' || event.target.id === 'priceMax') {
      const { id, value } = event.target;
      if (id === 'priceMin') state.filters.minPrice = value;
      else state.filters.maxPrice = value;
      const minPrice = Number(state.filters.minPrice) || 0;
      const maxPrice = Number(state.filters.maxPrice);
      if (state.filters.maxPrice !== '' && minPrice > maxPrice) {
        if (id === 'priceMin') state.filters.maxPrice = value;
        else state.filters.minPrice = value;
      }
      renderRoute({ keepScroll: true });
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'coName') {
      event.target.value = event.target.value.replace(/[^\p{L}\p{M}\s.'’\-]/gu, '');
    } else if (event.target.id === 'coPhone') {
      event.target.value = event.target.value.replace(/\D/g, '').slice(0, 15);
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target.id === 'loginForm') {
      event.preventDefault();
      submitLogin(event.target);
    } else if (event.target.id === 'checkoutForm') {
      event.preventDefault();
      submitCheckout(event.target);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
    if (event.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
      event.preventDefault();
      document.getElementById('globalSearch')?.focus();
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.getElementById('globalSearch')?.focus();
    }
  });

  document.getElementById('globalSearch').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      state.search = event.target.value.trim();
      navigate('/products');
    }
  });

  document.querySelector('[data-search-submit]')?.addEventListener('click', () => {
    state.search = document.getElementById('globalSearch').value.trim();
    navigate('/products');
  });

  document.getElementById('cartButton').addEventListener('click', () => navigate('/cart'));
  document.getElementById('loginButton').addEventListener('click', showAccountModal);
  document.getElementById('storeMenuButton')?.addEventListener('click', (event) => {
    const nav = document.getElementById('storeNav');
    const open = nav.classList.toggle('is-open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.getElementById('wishlistButton')?.addEventListener('click', () => {
    const saved = state.products.filter((product) => state.wishlist.includes(product.id));
    openModal(`<div class="modal__header"><div><h2 class="modal__title">Danh sách yêu thích</h2><p class="muted caption">${saved.length} mục đã lưu</p></div><button class="cookie-banner__close" data-close-modal type="button" aria-label="Đóng">×</button></div><div class="modal__body">${saved.length ? `<div class="product-grid store-product-grid">${saved.map(productCard).join('')}</div>` : '<div class="empty-state"><h3>Danh sách yêu thích trống</h3><p class="muted">Hãy lưu những sản phẩm bạn muốn xem lại sau.</p></div>'}</div>`);
  });
  modalBackdrop.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) closeModal();
  });

  document.getElementById('dismissCookies').addEventListener('click', () => {
    document.getElementById('cookieBanner').classList.add('is-hidden');
    try { localStorage.setItem(COOKIE_KEY, 'dismissed'); } catch (error) {}
  });

  window.addEventListener('hashchange', () => renderRoute());

  window.addEventListener('storage', (event) => {
    if (event.key === SESSION_KEY) {
      state.session = readJSON(SESSION_KEY, null);
      updateHeader();
      if (!state.session && modalBackdrop.classList.contains('is-open')) showAccountModal();
    }
    if (event.key === CART_KEY) {
      state.cart = readJSON(CART_KEY, []);
      updateHeader();
      if (currentRoute() === '/cart') renderRoute({ keepScroll: true });
    }
  });

  if (readJSON(COOKIE_KEY, null) === 'dismissed') {
    document.getElementById('cookieBanner').classList.add('is-hidden');
  }

  updateHeader();
  const loaderFallback = window.setTimeout(() => window.Zenvora?.hideAppLoader(), 8000);
  Promise.allSettled([renderRoute(), window.Zenvora?.ready])
    .then(([routeResult]) => {
      if (routeResult.status === 'rejected') {
        console.error('Không thể tải trang cửa hàng:', routeResult.reason);
        app.innerHTML = `<section class="section"><div class="container">${emptyState('Không thể tải cửa hàng', 'Vui lòng thử tải lại trang.')}</div></section>`;
      }
    })
    .finally(() => {
      window.clearTimeout(loaderFallback);
      window.Zenvora?.hideAppLoader();
    });
})();
