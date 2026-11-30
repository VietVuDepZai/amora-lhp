(function () {
  'use strict';

  const img = (seed) => `https://picsum.photos/seed/${seed}/800/800`;
  const SESSION_KEY = 'craftwork_session';
  const THEME_KEY = 'zenvora_admin_theme';
  const RANGE_KEY = 'craftwork_admin_range';
  const VND_RATE = 25000;

  const CATEGORY_LABELS = {
    'UI Kits': 'Bộ UI',
    Mockups: 'Mockup',
    Icons: 'Biểu tượng',
    Type: 'Typography',
    Inspiration: 'Cảm hứng'
  };

  const DEFAULT_CATEGORIES = ['UI Kits', 'Mockups', 'Icons', 'Type', 'Inspiration', 'Combo'];

  const BADGE_LABELS = {
    Bestseller: 'Bán chạy',
    New: 'Mới',
    Pro: 'Pro'
  };

  const STATUS_LABELS = {
    pending: 'Chờ xử lý',
    paid: 'Đã thanh toán',
    fulfilled: 'Đã hoàn tất',
    refunded: 'Đã hoàn tiền',
    succeeded: 'Thành công',
    failed: 'Thất bại',
    active: 'Hoạt động',
    inactive: 'Ngưng hoạt động',
    waiting: 'Chờ nhận đơn',
    accepted: 'Đã nhận',
    scheduled: 'Đã hẹn giao',
    in_transit: 'Đang giao',
    arrived: 'Đã đến',
    delivered: 'Đã giao thành công'
  };

  const ROLE_LABELS = {
    admin: 'Quản trị viên',
    staff: 'Nhân viên',
    customer: 'Khách hàng'
  };

  const DELIVERY_LABELS = {
    waiting: 'Chờ nhận đơn',
    accepted: 'Đã nhận',
    scheduled: 'Đã hẹn giao',
    in_transit: 'Đang giao',
    arrived: 'Đã đến',
    delivered: 'Đã giao thành công'
  };

  const REPORT_LABELS = {
    revenue: 'doanh thu',
    orders: 'Đơn hàng',
    products: 'Sản phẩm',
    finance: 'tài chính'
  };

  const categoryLabel = (value) => CATEGORY_LABELS[value] || value;
  const badgeLabel = (value) => BADGE_LABELS[value] || value;
  const statusLabel = (value) => STATUS_LABELS[value] || DELIVERY_LABELS[value] || value || '—';
  const roleLabel = (value) => ROLE_LABELS[value] || value || '—';
  const vnd = (value) => (value == null ? value : Math.round(Number(value) * VND_RATE));

  function readJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) {}
  }

  function readString(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeString(key, value) {
    try { localStorage.setItem(key, value); } catch (error) {}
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

  function addressMapUrl(value) {
    const address = String(value || '');
    const location = address.match(/Vị trí giao hàng:\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);
    const query = location ? `${location[1]},${location[2]}` : address;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  const currency = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  });

  const compactCurrency = new Intl.NumberFormat('vi-VN', {
    notation: 'compact',
    maximumFractionDigits: 1
  });

  function money(value) {
    return currency.format(Number(value) || 0);
  }

  function compactMoney(value) {
    return `${compactCurrency.format(Number(value) || 0)} ₫`;
  }

  function formatDate(value) {
    if (!value) return '—';
    const day = String(value).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      const [year, month, date] = day.split('-');
      return `${date}/${month}/${year}`;
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return esc(value);
    return parsed.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function formatDateTime(value) {
    if (!value) return '—';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return esc(value);
    return parsed.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatDayShort(day) {
    return `${day.slice(8, 10)}/${day.slice(5, 7)}`;
  }

  function localISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function statusTone(value) {
    const normalized = String(value || '').toLowerCase();
    if (['paid', 'fulfilled', 'succeeded', 'active', 'accepted', 'scheduled', 'in_transit', 'arrived', 'delivered'].includes(normalized)) return 'success';
    if (['pending', 'waiting'].includes(normalized)) return 'warning';
    if (['refunded', 'failed', 'cancelled', 'inactive'].includes(normalized)) return 'danger';
    return 'neutral';
  }

  function statusBadge(value) {
    return `<span class="badge badge--${statusTone(value)}">${esc(statusLabel(value))}</span>`;
  }

  function stockBadge(stock) {
    const value = Number(stock) || 0;
    return `<span class="badge badge--${value > 40 ? 'success' : 'warning'}">${value > 40 ? 'Còn hàng' : 'Sắp hết'}</span>`;
  }

  function optionLabel(value) {
    if (value === 'true') return 'Có';
    if (value === 'false') return 'Không';
    if (ROLE_LABELS[value]) return ROLE_LABELS[value];
    if (STATUS_LABELS[value]) return STATUS_LABELS[value];
    return value;
  }

  const FALLBACK_PRODUCTS = [
    ['p-01', 'Atlas UI Kit', 'UI Kits', 49, 69, 'Bestseller', true, 128, 'craftwork-atlas'],
    ['p-02', 'Monograph Mockups', 'Mockups', 29, 39, 'New', true, 94, 'craftwork-monograph'],
    ['p-03', 'Gridline Icons', 'Icons', 19, null, '', true, 210, 'craftwork-gridline'],
    ['p-04', 'Editorial Type Pair', 'Type', 39, 49, 'Pro', false, 76, 'craftwork-editorial'],
    ['p-05', 'Notebook System', 'UI Kits', 59, null, '', true, 61, 'craftwork-notebook'],
    ['p-06', 'Studio Scene Mocks', 'Mockups', 35, 45, 'Bestseller', true, 88, 'craftwork-studio'],
    ['p-07', 'Signal Icon Set', 'Icons', 24, null, '', false, 164, 'craftwork-signal'],
    ['p-08', 'Formwork Components', 'UI Kits', 45, 55, 'Pro', false, 73, 'craftwork-formwork'],
    ['p-09', 'Poster Studies', 'Inspiration', 15, null, '', false, 240, 'craftwork-posters'],
    ['p-10', 'Chrome Frame Kit', 'Mockups', 32, null, 'New', false, 135, 'craftwork-chrome']
  ].map(([id, name, category, price, compare, badge, featured, stock, seed]) => ({
    id,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category,
    price: vnd(price),
    compare_at_price: vnd(compare),
    image_url: img(seed),
    gallery: [img(seed)],
    description: 'Tài nguyên được tuyển chọn cho đội ngũ sản phẩm hiện đại.',
    badge,
    featured,
    rating: 4.7,
    reviews: 120,
    stock,
    created_at: '2026-03-20T09:00:00.000Z'
  }));

  const FALLBACK_CUSTOMERS = [
    ['c-01', 'Ava Thompson', 'ava@northstudio.co', '+1 415 555 0142', 'active', 3, 587],
    ['c-02', 'Noah Vermeer', 'noah@fieldnotes.io', '+31 20 555 0118', 'active', 2, 318],
    ['c-03', 'Mia Chen', 'mia@studioaxis.com', '+1 646 555 0193', 'active', 4, 742],
    ['c-04', 'Leo Martins', 'leo@papercut.pt', '+351 21 555 0176', 'pending', 1, 29],
    ['c-05', 'Iris Okafor', 'iris@madebylens.co', '+44 20 555 0129', 'active', 2, 198]
  ].map(([id, name, email, phone, status, orders, totalSpent]) => ({
    id,
    name,
    email,
    phone,
    status,
    orders,
    total_spent: vnd(totalSpent),
    created_at: '2026-02-10T10:00:00.000Z'
  }));

  const FALLBACK_ORDERS = [
    ['CW-1048', 'c-01', 'Ava Thompson', 'paid', 157, 2, '2026-04-02T09:12:00.000Z'],
    ['CW-1047', 'c-03', 'Mia Chen', 'fulfilled', 242, 5, '2026-04-01T15:48:00.000Z'],
    ['CW-1046', 'c-02', 'Noah Vermeer', 'pending', 68, 3, '2026-03-30T11:06:00.000Z'],
    ['CW-1045', 'c-05', 'Iris Okafor', 'paid', 95, 3, '2026-03-28T18:22:00.000Z'],
    ['CW-1044', 'c-04', 'Leo Martins', 'refunded', 29, 1, '2026-03-25T08:37:00.000Z'],
    ['CW-1043', 'c-03', 'Mia Chen', 'paid', 184, 5, '2026-03-22T13:14:00.000Z'],
    ['CW-1042', 'c-01', 'Ava Thompson', 'fulfilled', 215, 5, '2026-03-18T10:02:00.000Z'],
    ['CW-1041', 'c-02', 'Noah Vermeer', 'paid', 64, 4, '2026-03-14T16:55:00.000Z']
  ].map(([id, customerId, customerName, status, total, quantity, createdAt]) => ({
    id,
    customer_id: customerId,
    customer_name: customerName,
    customer_email: FALLBACK_CUSTOMERS.find((item) => item.id === customerId)?.email || '',
    status,
    total: vnd(total),
    items: Array.from({ length: quantity }, (_, index) => ({
      product_id: `p-0${(index % 10) + 1}`,
      name: FALLBACK_PRODUCTS[index % 10].name,
      quantity: 1,
      price: vnd(total / quantity)
    })),
    created_at: createdAt
  }));

  const FALLBACK_TRANSACTIONS = [
    ['txn-01', 'CW-1048', 'Ava Thompson', 157, 'Visa •••• 4242', 'succeeded'],
    ['txn-02', 'CW-1047', 'Mia Chen', 242, 'Mastercard •••• 5801', 'succeeded'],
    ['txn-03', 'CW-1046', 'Noah Vermeer', 68, 'Visa •••• 1904', 'pending'],
    ['txn-04', 'CW-1045', 'Iris Okafor', 95, 'Amex •••• 1007', 'succeeded'],
    ['txn-05', 'CW-1044', 'Leo Martins', 29, 'Visa •••• 7621', 'refunded'],
    ['txn-06', 'CW-1043', 'Mia Chen', 184, 'Mastercard •••• 5801', 'succeeded'],
    ['txn-07', 'CW-1042', 'Ava Thompson', 215, 'Visa •••• 4242', 'succeeded'],
    ['txn-08', 'CW-1041', 'Noah Vermeer', 64, 'Visa •••• 1904', 'succeeded'],
    ['txn-09', 'CW-1040', 'Iris Okafor', 103, 'Amex •••• 1007', 'succeeded'],
    ['txn-10', 'CW-1039', 'Leo Martins', 19, 'Visa •••• 7621', 'pending']
  ].map(([id, orderId, customerName, amount, method, status], index) => ({
    id,
    order_id: orderId,
    customer_name: customerName,
    amount: vnd(amount),
    method,
    status,
    created_at: `2026-03-${String(28 - index).padStart(2, '0')}T12:00:00.000Z`
  }));

  const FALLBACK_ACCOUNTS = [
    ['00000000-0000-4000-8000-000000000001', 'Demo Admin', 'admin@demo.com', 'admin', 'active'],
    ['00000000-0000-4000-8000-000000000002', 'Ava Thompson', 'ava@northstudio.co', 'customer', 'active'],
    ['00000000-0000-4000-8000-000000000003', 'Noah Vermeer', 'noah@fieldnotes.io', 'customer', 'active'],
    ['00000000-0000-4000-8000-000000000004', 'Mia Chen', 'mia@studioaxis.com', 'customer', 'active'],
    ['00000000-0000-4000-8000-000000000005', 'Leo Martins', 'leo@papercut.pt', 'customer', 'active'],
    ['00000000-0000-4000-8000-000000000006', 'Iris Okafor', 'iris@madebylens.co', 'customer', 'active']
  ].map(([id, name, email, role, status]) => ({ id, name, email, role, status, created_at: '2026-01-01T00:00:00.000Z' }));

  const FALLBACK_DB = {
    products: FALLBACK_PRODUCTS,
    orders: FALLBACK_ORDERS,
    customers: FALLBACK_CUSTOMERS,
    transactions: FALLBACK_TRANSACTIONS,
    accounts: FALLBACK_ACCOUNTS,
    categories: DEFAULT_CATEGORIES.map((name, index) => ({ id: `cat-${index + 1}`, name, created_at: '2025-01-01T00:00:00.000Z' }))
  };
  const CONFIG = {
    categories: {
      title: 'Danh mục',
      singular: 'danh mục',
      path: '/categories',
      columns: [
        { key: 'name', label: 'Tên danh mục', render: (row) => `<span class="data-table__strong">${esc(row.name)}</span>` },
        { key: 'created_at', label: 'Ngày tạo', render: (row) => formatDate(row.created_at) }
      ],
      fields: [
        { name: 'name', label: 'Tên danh mục', type: 'text', required: true }
      ]
    },
    orders: {
      title: 'Đơn hàng',
      singular: 'đơn hàng',
      path: '/orders',
      columns: [
        { key: 'id', label: 'Mã đơn', render: (row) => `<span class="data-table__strong">${esc(row.id)}</span>` },
        { key: 'customer_name', label: 'Khách hàng' },
        { key: 'items', label: 'Sản phẩm', render: (row) => `${(row.items || []).reduce((sum, item) => sum + Number(item.quantity || 1), 0)} món` },
        { key: 'total', label: 'Tổng tiền', render: (row) => money(row.total) },
        { key: 'status', label: 'Trạng thái', render: (row) => statusBadge(row.status) },
        { key: 'delivery_status', label: 'Giao hàng', render: (row) => statusBadge(row.delivery_status || 'waiting') },
        { key: 'assigned_name', label: 'Phụ trách', render: (row) => esc(row.assigned_name || 'Chưa nhận') },
        { key: 'created_at', label: 'Ngày tạo', render: (row) => formatDate(row.created_at) }
      ],
      fields: [
        { name: 'id', label: 'Mã đơn', type: 'text', createOnly: true },
        { name: 'customer_name', label: 'Khách hàng', type: 'text', required: true },
        { name: 'customer_email', label: 'Email', type: 'email' },
        { name: 'customer_phone', label: 'Số điện thoại', type: 'text' },
        { name: 'shipping_address', label: 'Địa chỉ giao hàng', type: 'text' },
        { name: 'order_note', label: 'Ghi chú', type: 'textarea', full: true },
        { name: 'total', label: 'Tổng tiền (₫)', type: 'number', required: true },
        { name: 'status', label: 'Trạng thái', type: 'select', options: ['pending', 'paid', 'fulfilled', 'refunded'] }
      ]
    },
    products: {
      title: 'Sản phẩm',
      singular: 'sản phẩm',
      path: '/products',
      columns: [
        { key: 'image_url', label: 'Sản phẩm', render: (row) => `<div style="display:flex;align-items:center;gap:12px"><img class="table-thumb" src="${esc(row.image_url)}" alt=""><span class="data-table__strong">${esc(row.name)}</span></div>` },
        { key: 'category', label: 'Danh mục', render: (row) => esc(categoryLabel(row.category)) },
        { key: 'price', label: 'Giá', render: (row) => money(row.price) },
        { key: 'stock', label: 'Tồn kho', render: (row) => stockBadge(row.stock) },
        { key: 'badge', label: 'Nhãn', render: (row) => row.badge ? `<span class="badge">${esc(badgeLabel(row.badge))}</span>` : '—' },
        { key: 'created_at', label: 'Ngày thêm', render: (row) => formatDate(row.created_at) }
      ],
      fields: [
        { name: 'id', label: 'Mã sản phẩm', type: 'text', createOnly: true },
        { name: 'name', label: 'Tên sản phẩm', type: 'text', required: true, hint: 'Đường dẫn sản phẩm sẽ tự tạo từ tên, ví dụ: Hoa hồng → hoa-hong.' },
        { name: 'slug', label: 'Slug', type: 'text', createOnly: true, autoGenerated: true },
        { name: 'category', label: 'Danh mục', type: 'category', required: true },
        { name: 'price', label: 'Giá (₫)', type: 'number', required: true },
        { name: 'image_url', label: 'Ảnh sản phẩm', type: 'image' },
        { name: 'stock', label: 'Tồn kho (số lượng)', type: 'number' },
        { name: 'description', label: 'Mô tả', type: 'textarea', full: true }
      ]
    },
    transactions: {
      title: 'Giao dịch',
      singular: 'giao dịch',
      path: '/transactions',
      columns: [
        { key: 'id', label: 'Mã giao dịch', render: (row) => `<span class="data-table__strong">${esc(row.id)}</span>` },
        { key: 'order_id', label: 'Mã đơn' },
        { key: 'customer_name', label: 'Khách hàng' },
        { key: 'amount', label: 'Số tiền', render: (row) => money(row.amount) },
        { key: 'method', label: 'Phương thức' },
        { key: 'status', label: 'Trạng thái', render: (row) => statusBadge(row.status) },
        { key: 'created_at', label: 'Ngày tạo', render: (row) => formatDate(row.created_at) }
      ],
      fields: [
        { name: 'id', label: 'Mã giao dịch', type: 'text', createOnly: true },
        { name: 'order_id', label: 'Mã đơn', type: 'text' },
        { name: 'customer_name', label: 'Khách hàng', type: 'text', required: true },
        { name: 'amount', label: 'Số tiền (₫)', type: 'number' },
        { name: 'method', label: 'Phương thức', type: 'text' },
        { name: 'status', label: 'Trạng thái', type: 'select', options: ['pending', 'succeeded', 'refunded'] }
      ]
    },
    customers: {
      title: 'Khách hàng',
      singular: 'khách hàng',
      path: '/customers',
      columns: [
        { key: 'name', label: 'Tên', render: (row) => `<span class="data-table__strong">${esc(row.name)}</span>` },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Điện thoại' },
        { key: 'orders', label: 'Số đơn' },
        { key: 'total_spent', label: 'Tổng chi', render: (row) => money(row.total_spent) },
        { key: 'status', label: 'Trạng thái', render: (row) => statusBadge(row.status) }
      ],
      fields: [
        { name: 'id', label: 'Mã khách hàng', type: 'text', createOnly: true },
        { name: 'name', label: 'Tên', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Điện thoại', type: 'text' },
        { name: 'orders', label: 'Số đơn', type: 'number' },
        { name: 'total_spent', label: 'Tổng chi (₫)', type: 'number' },
        { name: 'status', label: 'Trạng thái', type: 'select', options: ['active', 'pending'] }
      ]
    },
    accounts: {
      title: 'Tài khoản',
      singular: 'tài khoản',
      path: '/auth/accounts',
      columns: [
        { key: 'name', label: 'Tên', render: (row) => `<span class="data-table__strong">${esc(row.name)}</span>` },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Vai trò', render: (row) => `<span class="badge badge--${row.role === 'admin' ? 'success' : 'neutral'}">${esc(roleLabel(row.role))}</span>` },
        { key: 'status', label: 'Trạng thái', render: (row) => statusBadge(row.status) },
        { key: 'created_at', label: 'Ngày tạo', render: (row) => formatDate(row.created_at) }
      ],
      fields: [
        { name: 'name', label: 'Tên', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'password', label: 'Mật khẩu', type: 'text', createOnly: true },
        { name: 'role', label: 'Vai trò', type: 'select', options: ['customer', 'staff', 'admin'] },
        { name: 'status', label: 'Trạng thái', type: 'select', options: ['active', 'pending'] }
      ]
    },
    settings: {
      title: 'Cài đặt thương hiệu',
      singular: 'cài đặt thương hiệu',
      path: '/settings',
      columns: [],
      fields: []
    }
  };

  const RANGE_VALUES = ['all', '7', '30', '90', '365'];
  const savedRange = readString(RANGE_KEY, 'all');

  const state = {
    view: 'dashboard',
    search: '',
    range: RANGE_VALUES.includes(savedRange) ? savedRange : 'all',
    rows: [],
    categories: DEFAULT_CATEGORIES.map((name, index) => ({ id: `cat-${index + 1}`, name })),
    session: readJSON(SESSION_KEY, null),
    source: 'demo',
    sourceNote: '',
    charts: [],
    adminRealtimeSubscription: null,
    adminRealtimePoll: null,
    settings: null
  };

  const adminLogin = document.getElementById('adminLogin');
  const adminShell = document.getElementById('adminShell');
  const adminSidebar = document.getElementById('adminSidebar');
  const adminMenuToggle = document.getElementById('adminMenuToggle');
  const adminApp = document.getElementById('adminApp');
  const adminModalBackdrop = document.getElementById('adminModalBackdrop');
  const adminModalRoot = document.getElementById('adminModalRoot');
  const adminPageTitle = document.getElementById('adminPageTitle');
  const adminRange = document.getElementById('adminRange');
  let sessionRefreshPromise = null;
  let isAdminSidebarCollapsed = false;
  let isAdminSidebarCompact = false;
  let lastAdminShellWidth = null;

  function setAdminSidebarCollapsed(collapsed) {
    isAdminSidebarCollapsed = Boolean(collapsed);
    adminShell.classList.toggle('is-sidebar-collapsed', isAdminSidebarCollapsed);
    adminMenuToggle.setAttribute('aria-expanded', String(!isAdminSidebarCollapsed));
    const label = isAdminSidebarCollapsed ? 'Mở rộng menu điều hướng' : 'Thu gọn menu điều hướng';
    adminMenuToggle.setAttribute('aria-label', label);
    adminMenuToggle.title = label;
  }

  function setAdminSidebarCompact(compact) {
    isAdminSidebarCompact = Boolean(compact);
    adminShell.classList.toggle('is-sidebar-compact', isAdminSidebarCompact);
  }

  function updateAdminSidebarForWidth(width, force = false) {
    if (adminShell.classList.contains('is-hidden')) return;
    if (!force && width === lastAdminShellWidth) return;
    lastAdminShellWidth = width;

    const shellStyles = window.getComputedStyle(adminShell);
    const sidebarWidth = Number.parseFloat(shellStyles.getPropertyValue('--admin-sidebar-expanded-width')) || 264;
    const mainMinWidth = Number.parseFloat(shellStyles.getPropertyValue('--admin-main-min-width')) || 620;
    const compact = width < sidebarWidth + mainMinWidth;
    setAdminSidebarCompact(compact);
    setAdminSidebarCollapsed(compact);
  }

  if ('ResizeObserver' in window) {
    const adminSidebarResizeObserver = new window.ResizeObserver(() => {
      updateAdminSidebarForWidth(adminShell.clientWidth);
    });
    adminSidebarResizeObserver.observe(adminShell);
  } else {
    window.addEventListener('resize', () => updateAdminSidebarForWidth(adminShell.clientWidth));
  }

  function normalizeOrder(order) {
    const items = order.order_items || order.items || [];
    return { ...order, items };
  }

  function fallbackRequest(path, options) {
    const method = (options.method || 'GET').toUpperCase();
    const url = new URL(path, 'http://local');
    if (url.pathname.startsWith('/uploads/')) throw new Error('Tính năng tải ảnh hiện chưa khả dụng. Vui lòng thử lại sau.');
    const body = options.body && typeof options.body === 'string' ? JSON.parse(options.body) : {};
    const parts = url.pathname.split('/').filter(Boolean);

    if (method === 'POST' && url.pathname === '/auth/login') {
      const email = String(body.email || '').toLowerCase();
      if (email !== 'admin@demo.com' || body.password !== 'admin123') throw new Error('Email hoặc mật khẩu không đúng');
      const user = { id: 'local-admin', email, name: 'Demo Admin', role: 'admin' };
      const next = { token: `local_${Date.now().toString(36)}`, user };
      state.session = next;
      writeJSON(SESSION_KEY, next);
      return next;
    }

    if (method === 'POST' && url.pathname === '/auth/logout') return null;
    if (method === 'GET' && url.pathname === '/auth/me') return state.session?.user || null;
    if (method === 'POST' && url.pathname === '/auth/refresh') throw new Error('Không thể làm mới phiên đăng nhập');
    const table = parts[0] === 'auth' ? parts[1] : parts[0];
    const collection = FALLBACK_DB[table];
    if (!collection) throw new Error(`Bản demo ngoại tuyến không có endpoint cho ${path}`);

    const id = parts.length > 1 ? decodeURIComponent(parts[parts.length - 1]) : null;
    if (method === 'GET') return id ? collection.find((row) => row.id === id) || null : [...collection];

    if (method === 'POST') {
      const prefix = { products: 'p', orders: 'CW', customers: 'c', transactions: 'txn', accounts: 'u' }[table] || 'id';
      const record = {
        ...body,
        id: body.id || `${prefix}-${Date.now().toString(36)}`,
        created_at: body.created_at || new Date().toISOString()
      };
      delete record.password;
      collection.unshift(record);
      return record;
    }

    if (method === 'PATCH') {
      const index = collection.findIndex((row) => row.id === id);
      if (index < 0) throw new Error('Không tìm thấy bản ghi');
      collection[index] = { ...collection[index], ...body };
      delete collection[index].password;
      return collection[index];
    }

    if (method === 'DELETE') {
      const index = collection.findIndex((row) => row.id === id);
      if (index < 0) throw new Error('Không tìm thấy bản ghi');
      collection.splice(index, 1);
      return null;
    }

    throw new Error(`Phương thức ${method} không được hỗ trợ`);
  }

  async function refreshSession() {
    if (!state.session?.refresh_token) return false;
    if (!sessionRefreshPromise) {
      const refreshToken = state.session.refresh_token;
      sessionRefreshPromise = (async () => {
        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshToken })
          });
          if (!response.ok) return false;
          const next = await response.json();
          if (state.session?.refresh_token !== refreshToken) return false;
          state.session = next;
          writeJSON(SESSION_KEY, next);
          return true;
        } catch (error) {
          return false;
        } finally {
          sessionRefreshPromise = null;
        }
      })();
    }
    return sessionRefreshPromise;
  }

  async function api(path, options, retry) {
    const settings = options || {};
    if (state.session?.refresh_token && state.session.expires_at) {
      const expiresSoon = state.session.expires_at * 1000 < Date.now() + 60000;
      if (expiresSoon) await refreshSession();
    }

    const headers = Object.assign({}, settings.headers || {});
    if (typeof settings.body === 'string' && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if (state.session?.token) headers.Authorization = `Bearer ${state.session.token}`;

    let response;
    try {
      response = await fetch(`/api${path}`, Object.assign({}, settings, { headers }));
    } catch (error) {
      if (path === '/settings' || path.startsWith('/orders')
        || path.startsWith('/uploads/brand-logo')) {
        throw new Error('Không thể kết nối máy chủ; thay đổi chưa được lưu.');
      }
      return fallbackRequest(path, settings);
    }

    if (response.status === 401 && path !== '/auth/login' && retry !== false) {
      const refreshed = await refreshSession();
      if (refreshed) return api(path, options, false);
      state.session = null;
      writeJSON(SESSION_KEY, null);
      if (!adminShell.classList.contains('is-hidden')) showLogin('Phiên đăng nhập đã hết hạn.');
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

  function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, redraw) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    writeString(THEME_KEY, next);
    const label = document.getElementById('adminThemeLabel');
    if (label) label.textContent = next === 'dark' ? 'Chế độ sáng' : 'Chế độ tối';
    const button = document.getElementById('adminTheme');
    if (button) {
      button.setAttribute('aria-label', next === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối');
      button.title = next === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối';
    }
    if (redraw && !adminShell.classList.contains('is-hidden')) renderView();
  }

  function updateSource() {
    const source = document.getElementById('adminSource');
    const loginSource = document.getElementById('adminLoginSource');
    const live = state.source === 'supabase';
    if (source) {
      source.textContent = live ? 'Supabase' : 'Dữ liệu demo';
      source.className = `admin-source admin-source--${live ? 'live' : 'demo'}`;
      source.title = live ? 'Đang dùng dữ liệu Supabase' : (state.sourceNote || 'Supabase chưa sẵn sàng');
    }
    if (loginSource) {
      loginSource.textContent = live
        ? 'Nguồn dữ liệu: Supabase'
        : 'Supabase chưa sẵn sàng — đang dùng dữ liệu demo.';
    }
  }

  function stopAdminRealtime() {
    if (state.adminRealtimePoll) window.clearInterval(state.adminRealtimePoll);
    state.adminRealtimePoll = null;
    if (state.adminRealtimeSubscription) {
      state.adminRealtimeSubscription.unsubscribe().catch((error) => console.error('Realtime disconnect failed:', error));
    }
    state.adminRealtimeSubscription = null;
  }

  async function startAdminRealtime() {
    stopAdminRealtime();
    try {
      const subscription = await window.Zenvora.subscribeRealtime('orders:admin', 'order.updated', () => {
        if (document.visibilityState === 'visible') renderView();
      });
      if (adminShell.classList.contains('is-hidden')) {
        subscription.unsubscribe().catch((error) => console.error(error));
        return;
      }
      state.adminRealtimeSubscription = subscription;
    } catch (error) {
      console.error('Admin realtime unavailable:', error);
      if (adminShell.classList.contains('is-hidden')) return;
      showAdminToast('Realtime chưa khả dụng; danh sách sẽ tự làm mới mỗi 15 giây.', 'error');
      state.adminRealtimePoll = window.setInterval(() => {
        if (document.visibilityState === 'visible' && !adminShell.classList.contains('is-hidden')) renderView();
      }, 15000);
    }
  }

  async function loadHealth() {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) throw new Error('API không phản hồi');
      const payload = await response.json();
      state.source = payload.source === 'supabase' ? 'supabase' : 'demo';
      state.sourceNote = payload.supabase?.error || '';
    } catch (error) {
      state.source = 'demo';
      state.sourceNote = 'Không kết nối được API. Hãy chạy node server.js.';
    }
    updateSource();
  }

  function rangeDates() {
    if (state.range === 'all') return { from: '', to: '' };
    const toDate = new Date();
    toDate.setHours(0, 0, 0, 0);
    const fromDate = new Date(toDate);
    fromDate.setDate(fromDate.getDate() - Number(state.range) + 1);
    return { from: localISO(fromDate), to: localISO(toDate) };
  }

  function rangeLabel() {
    if (state.range === 'all') return 'Tất cả thời gian';
    const { from, to } = rangeDates();
    return `${formatDate(from)} – ${formatDate(to)}`;
  }

  function rangeFiltered(rows) {
    if (state.range === 'all') return rows;
    const { from, to } = rangeDates();
    return rows.filter((row) => {
      const day = String(row.created_at || '').slice(0, 10);
      if (!day) return true;
      if (from && day < from) return false;
      if (to && day > to) return false;
      return true;
    });
  }

  function searchText(row) {
    const extras = [
      STATUS_LABELS[row.status],
      ROLE_LABELS[row.role],
      CATEGORY_LABELS[row.category],
      BADGE_LABELS[row.badge]
    ].filter(Boolean).join(' ');
    return `${Object.values(row).map((value) => typeof value === 'object' ? '' : value).join(' ')} ${extras}`.toLowerCase();
  }

  function filtered(rows) {
    if (!state.search) return rows;
    const query = state.search.toLowerCase();
    return rows.filter((row) => searchText(row).includes(query));
  }

  function sourceNotice() {
    return '';
    const note = state.sourceNote ? ` Chi tiết: ${esc(state.sourceNote)}.` : '';
    return `
      <div class="admin-notice">
        <strong>Đang dùng dữ liệu demo.</strong> Supabase chưa sẵn sàng.${note}
        Chạy <code>backend/supabase/schema.sql</code> rồi <code>backend/supabase/seed.sql</code> để dùng dữ liệu thật.
      </div>`;
  }

  function showLogin(message) {
    stopAdminRealtime();
    setAdminSidebarCollapsed(false);
    lastAdminShellWidth = null;
    adminShell.classList.add('is-hidden');
    adminLogin.classList.remove('is-hidden');
    const error = document.getElementById('adminLoginError');
    if (message) {
      error.textContent = message;
      error.classList.remove('is-hidden');
    } else {
      error.textContent = '';
      error.classList.add('is-hidden');
    }
    updateSource();
  }

  function activate() {
    adminLogin.classList.add('is-hidden');
    adminShell.classList.remove('is-hidden');
    lastAdminShellWidth = null;
    updateAdminSidebarForWidth(adminShell.clientWidth, true);
    const name = state.session?.user?.name || 'Admin';
    document.getElementById('adminAvatar').textContent = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
    const nameNode = document.getElementById('adminUserName');
    if (nameNode) nameNode.textContent = name;
    const roleNode = document.getElementById('adminUserRole');
    const role = state.session?.user?.role;
    if (roleNode) roleNode.textContent = roleLabel(role);
    document.querySelectorAll('.admin-nav__item').forEach((item) => {
      item.hidden = role === 'staff' && item.dataset.view !== 'orders';
    });
    renderView();
    startAdminRealtime();
  }

  async function init() {
    applyTheme(currentTheme(), false);
    await loadHealth();

    if (!state.session || !['admin', 'staff'].includes(state.session.user?.role)) {
      showLogin(state.session ? 'Bạn cần quyền nhân viên để truy cập.' : '');
      return;
    }

    try {
      const me = await api('/auth/me');
      if (!me || !['admin', 'staff'].includes(me.role)) {
        state.session = null;
        writeJSON(SESSION_KEY, null);
        showLogin('Bạn cần quyền nhân viên để truy cập.');
        return;
      }
    } catch (error) {
      showLogin(error.message);
      return;
    }

    activate();
  }

  async function login(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const button = event.target.querySelector('[type="submit"]');
    const error = document.getElementById('adminLoginError');
    button.disabled = true;
    error.classList.add('is-hidden');
    try {
      const result = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: data.get('email'), password: data.get('password') })
      });
      if (!['admin', 'staff'].includes(result.user?.role)) throw new Error('Tài khoản này không có quyền truy cập khu vực quản lý.');
      state.session = result;
      writeJSON(SESSION_KEY, result);
      activate();
      showAdminToast('Đăng nhập thành công', 'success');
    } catch (failure) {
      error.textContent = failure.message;
      error.classList.remove('is-hidden');
      showAdminToast(failure.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } catch (error) {}
    state.session = null;
    writeJSON(SESSION_KEY, null);
    destroyCharts();
    closeForm();
    showLogin();
    location.hash = '';
    showAdminToast('Đã đăng xuất', 'success');
  }

  function go(view) {
    if (location.hash === `#${view}`) renderView();
    else location.hash = view;
  }

  async function loadRows(view) {
    const rows = await api(CONFIG[view].path);
    const normalized = (Array.isArray(rows) ? rows : []).map((row) => view === 'orders' ? normalizeOrder(row) : row);
    state.rows = normalized;
    return filtered(rangeFiltered(normalized));
  }

  function renderCell(column, row) {
    return column.render ? column.render(row) : esc(row[column.key] == null || row[column.key] === '' ? '—' : row[column.key]);
  }

  function tableMarkup(rows, columns, table) {
    if (!rows.length) {
      return `<div class="empty-state admin-empty"><h3>Không có bản ghi</h3><p class="muted">Thử tìm với từ khóa khác hoặc thêm bản ghi mới.</p></div>`;
    }

    return `
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr>${columns.map((column) => `<th>${esc(column.label)}</th>`).join('')}<th></th></tr></thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                ${columns.map((column) => `<td>${renderCell(column, row)}</td>`).join('')}
                <td>
                  <div class="table-actions">
                    ${table === 'orders' ? `<button class="btn btn--secondary btn--small" data-order-details="${esc(row.id)}" type="button">Chi tiết</button>` : ''}
                    ${state.session?.user?.role === 'admin' ? `
                      <button class="icon-action" data-edit="${esc(row.id)}" data-table="${esc(table)}" type="button" aria-label="Sửa">
                        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.5-1 10-10-3.5-3.5-10 10L4 20Z"/><path d="m13.5 6.5 4 4"/></svg>
                      </button>
                      <button class="icon-action icon-action--danger" data-delete="${esc(row.id)}" data-table="${esc(table)}" type="button" aria-label="Xóa">
                        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>
                      </button>` : ''}
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function chartCard(id, title, subtitle, options) {
    const settings = options || {};
    return `
      <div class="admin-card chart-card ${settings.wide ? 'chart-card--wide' : ''}">
        <div class="admin-section-head">
          <div>
            <h2>${esc(title)}</h2>
            <p class="caption muted">${esc(subtitle)}</p>
          </div>
        </div>
        <div class="chart-box ${settings.compact ? 'chart-box--compact' : ''}"><canvas id="${esc(id)}"></canvas></div>
      </div>`;
  }

  function toolbar(view) {
    const isAdmin = state.session?.user?.role === 'admin';
    const exportable = isAdmin ? ({ dashboard: ['revenue', 'orders', 'finance'], orders: ['orders'], products: ['products'], transactions: ['finance'] }[view] || []) : [];
    return `
      <div class="admin-toolbar">
        ${exportable.map((type) => `<button class="btn btn--secondary btn--small" data-export="${type}" type="button">Xuất Excel ${esc(REPORT_LABELS[type])}</button>`).join('')}
        ${isAdmin && CONFIG[view] ? `<button class="btn btn--primary btn--small" data-admin-add="${esc(view)}" type="button">Thêm ${esc(CONFIG[view].singular)}</button>` : ''}
      </div>`;
  }

  function destroyCharts() {
    state.charts.forEach((chart) => {
      try { chart.destroy(); } catch (error) {}
    });
    state.charts = [];
  }

  function cssVar(name) {
    return getComputedStyle(document.body).getPropertyValue(name).trim();
  }

  function chartPalette() {
    const light = currentTheme() === 'light';
    return {
      text: cssVar('--admin-text') || (light ? '#000000' : '#ffffff'),
      muted: cssVar('--admin-text-muted') || (light ? '#606060' : '#9ea0a8'),
      grid: cssVar('--admin-chart-grid') || (light ? 'rgba(20,21,26,0.1)' : 'rgba(222,224,227,0.12)'),
      panel: cssVar('--admin-panel') || (light ? '#ffffff' : '#1e1e1e'),
      primary: cssVar('--color-christmas-red') || '#A8323E',
      secondary: cssVar('--color-pine-green') || '#285943',
      tertiary: cssVar('--color-champagne-gold') || '#C6A15B',
      neutral: cssVar('--color-ash-gray') || '#999999'
    };
  }

  function colorAlpha(hex, alpha) {
    const value = String(hex || '').replace('#', '');
    if (value.length !== 6) return hex;
    const number = parseInt(value, 16);
    return `rgba(${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}, ${alpha})`;
  }

  function mountChart(id, config) {
    const canvas = document.getElementById(id);
    if (!canvas || typeof Chart === 'undefined') return;
    state.charts.push(new Chart(canvas, config));
  }

  function revenueByDay(orders) {
    const map = new Map();
    orders
      .filter((order) => ['paid', 'fulfilled'].includes(order.status))
      .forEach((order) => {
        const day = String(order.created_at || '').slice(0, 10);
        if (!day) return;
        map.set(day, (map.get(day) || 0) + Number(order.total || 0));
      });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }

  function countBy(rows, key) {
    return rows.reduce((map, row) => {
      const value = row[key] || 'unknown';
      map[value] = (map[value] || 0) + 1;
      return map;
    }, {});
  }

  function topProducts(orders) {
    const map = new Map();
    orders
      .filter((order) => ['paid', 'fulfilled'].includes(order.status))
      .forEach((order) => {
        (order.items || []).forEach((item) => {
          const key = item.product_id || item.name;
          if (!map.has(key)) map.set(key, { name: item.name || key, quantity: 0, revenue: 0 });
          const group = map.get(key);
          group.quantity += Number(item.quantity || 0);
          group.revenue += Number(item.price || 0) * Number(item.quantity || 0);
        });
      });
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }

  function cashflowByDay(transactions) {
    const map = new Map();
    transactions.forEach((transaction) => {
      const day = String(transaction.created_at || '').slice(0, 10);
      if (!day) return;
      if (!map.has(day)) map.set(day, { income: 0, expense: 0 });
      const group = map.get(day);
      if (transaction.status === 'succeeded') group.income += Number(transaction.amount || 0);
      if (transaction.status === 'refunded') group.expense += Number(transaction.amount || 0);
    });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }

  function chartBase(palette, options) {
    const settings = options || {};
    const base = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 250 },
      plugins: {
        legend: {
          display: settings.legend !== false,
          position: 'bottom',
          labels: { color: palette.text, usePointStyle: true, boxWidth: 8, padding: 16 }
        }
      }
    };
    if (!settings.horizontal) {
      base.scales = {
        x: { grid: { display: false }, ticks: { color: palette.muted } },
        y: {
          beginAtZero: true,
          grid: { color: palette.grid },
          ticks: { color: palette.muted, callback: (value) => settings.money ? compactMoney(value) : value }
        }
      };
    } else {
      base.scales = {
        x: {
          beginAtZero: true,
          grid: { color: palette.grid },
          ticks: { color: palette.muted, callback: (value) => settings.money ? compactMoney(value) : value }
        },
        y: { grid: { display: false }, ticks: { color: palette.text } }
      };
    }
    return base;
  }

  function renderRevenueChart(id, orders) {
    const palette = chartPalette();
    const rows = revenueByDay(orders);
    const options = chartBase(palette, { legend: false });
    options.interaction = { mode: 'index', intersect: false };
    options.plugins.tooltip = {
      callbacks: {
        label: (context) => `Doanh thu: ${money(context.parsed.y)}`
      }
    };
    mountChart(id, {
      type: 'line',
      data: {
        labels: rows.map(([day]) => formatDayShort(day)),
        datasets: [{
          label: 'Doanh thu',
          data: rows.map(([, total]) => total),
          borderColor: palette.primary,
          backgroundColor: colorAlpha(palette.primary, 0.18),
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2
        }]
      },
      options
    });
  }

  function renderStatusChart(id, rows, options) {
    const palette = chartPalette();
    const order = options.order || [];
    const counts = countBy(rows, options.key || 'status');
    const keys = order.length ? order.filter((key) => counts[key]) : Object.keys(counts);
    const labels = keys.map(options.label || statusLabel);
    const colors = [palette.primary, palette.secondary, palette.tertiary, palette.neutral];
    mountChart(id, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: keys.map((key) => counts[key]),
          backgroundColor: keys.map((key, index) => colors[index % colors.length]),
          borderColor: palette.panel,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: palette.text, usePointStyle: true, boxWidth: 8, padding: 16 }
          },
          tooltip: {
            callbacks: {
              label: (context) => `${context.label}: ${context.parsed}`
            }
          }
        }
      }
    });
  }

  function renderTopProductsChart(id, orders) {
    const palette = chartPalette();
    const rows = topProducts(orders);
    const options = chartBase(palette, { horizontal: true, money: true, legend: false });
    options.plugins.tooltip = {
      callbacks: {
        label: (context) => `Doanh thu: ${money(context.parsed.x)}`
      }
    };
    mountChart(id, {
      type: 'bar',
      data: {
        labels: rows.map((row) => row.name.length > 22 ? `${row.name.slice(0, 21)}…` : row.name),
        datasets: [{
          label: 'Doanh thu',
          data: rows.map((row) => row.revenue),
          backgroundColor: colorAlpha(palette.primary, 0.8),
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options
    });
  }

  function renderCategoryChart(id, products) {
    const palette = chartPalette();
    const counts = countBy(products, 'category');
    const keys = Object.keys(counts);
    mountChart(id, {
      type: 'bar',
      data: {
        labels: keys.map(categoryLabel),
        datasets: [{
          label: 'Sản phẩm',
          data: keys.map((key) => counts[key]),
          backgroundColor: colorAlpha(palette.primary, 0.8),
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: chartBase(palette, { legend: false })
    });
  }

  function renderCashflowChart(id, transactions) {
    const palette = chartPalette();
    const rows = cashflowByDay(transactions);
    const options = chartBase(palette, { money: true });
    options.plugins.tooltip = {
      callbacks: {
        label: (context) => `${context.dataset.label}: ${money(context.parsed.y)}`
      }
    };
    mountChart(id, {
      type: 'bar',
      data: {
        labels: rows.map(([day]) => formatDayShort(day)),
        datasets: [
          {
            label: 'Thu',
            data: rows.map(([, value]) => value.income),
            backgroundColor: colorAlpha(palette.primary, 0.85),
            borderRadius: 6,
            borderSkipped: false
          },
          {
            label: 'Hoàn tiền',
            data: rows.map(([, value]) => value.expense),
            backgroundColor: colorAlpha(palette.secondary, 0.85),
            borderRadius: 6,
            borderSkipped: false
          }
        ]
      },
      options
    });
  }

  function renderCharts(view, data) {
    if (typeof Chart === 'undefined') {
      document.querySelectorAll('.chart-box').forEach((box) => {
        box.innerHTML = '<p class="muted">Không tải được Chart.js.</p>';
      });
      return;
    }

    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.font.size = 12;

    if (view === 'dashboard') {
      renderRevenueChart('chartDashboardRevenue', data.orders);
      renderStatusChart('chartDashboardStatus', data.orders, {
        order: ['pending', 'paid', 'fulfilled', 'refunded']
      });
      renderTopProductsChart('chartDashboardTopProducts', data.orders);
    } else if (view === 'orders') {
      renderStatusChart('chartOrdersStatus', data.rows, {
        order: ['pending', 'paid', 'fulfilled', 'refunded']
      });
    } else if (view === 'products') {
      renderCategoryChart('chartProductsCategory', data.rows);
    } else if (view === 'transactions') {
      renderCashflowChart('chartTransactionsCashflow', data.rows);
    } else if (view === 'customers') {
      renderStatusChart('chartCustomersStatus', data.rows, {
        order: ['active', 'pending']
      });
    } else if (view === 'accounts') {
      renderStatusChart('chartAccountsRole', data.rows, {
        key: 'role',
        order: ['admin', 'customer'],
        label: roleLabel
      });
    }
  }

  async function renderDashboard() {
    const [ordersRaw, productsRaw, customersRaw, transactionsRaw] = await Promise.all([
      api('/orders'),
      api('/products'),
      api('/customers'),
      api('/transactions')
    ]);
    const orders = (Array.isArray(ordersRaw) ? ordersRaw : []).map(normalizeOrder);
    const products = Array.isArray(productsRaw) ? productsRaw : [];
    const customers = Array.isArray(customersRaw) ? customersRaw : [];
    const transactions = Array.isArray(transactionsRaw) ? transactionsRaw : [];
    const ordersInRange = rangeFiltered(orders);
    const customersInRange = rangeFiltered(customers);
    const transactionsInRange = rangeFiltered(transactions);
    const paidOrders = ordersInRange.filter((order) => ['paid', 'fulfilled'].includes(order.status));
    const revenue = paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const recent = filtered(ordersInRange).slice(0, 5);
    state.rows = orders;

    adminApp.innerHTML = `
      ${sourceNotice()}
      <div class="kpi-grid">
        <div class="admin-card">
          <p class="kpi__label">Doanh thu</p>
          <p class="kpi__value kpi__value--accent">${money(revenue)}</p>
          <p class="kpi__meta">${paidOrders.length} đơn đã thanh toán · ${esc(rangeLabel())}</p>
        </div>
        <div class="admin-card">
          <p class="kpi__label">Đơn hàng</p>
          <p class="kpi__value">${ordersInRange.length}</p>
          <p class="kpi__meta">${ordersInRange.filter((order) => order.status === 'pending').length} đang chờ xử lý</p>
        </div>
        <div class="admin-card">
          <p class="kpi__label">Sản phẩm</p>
          <p class="kpi__value">${products.length}</p>
          <p class="kpi__meta">${products.filter((product) => product.featured).length} đang nổi bật</p>
        </div>
        <div class="admin-card">
          <p class="kpi__label">Khách hàng</p>
          <p class="kpi__value">${customersInRange.length}</p>
          <p class="kpi__meta">${transactionsInRange.length} giao dịch trong kỳ</p>
        </div>
      </div>
      <div class="admin-section-head">
        <h2>Báo cáo nhanh</h2>
        ${toolbar('dashboard')}
      </div>
      <div class="chart-grid">
        ${chartCard('chartDashboardRevenue', 'Doanh thu theo ngày', rangeLabel(), { wide: true })}
        ${chartCard('chartDashboardStatus', 'Trạng thái đơn hàng', `${ordersInRange.length} đơn trong kỳ`, { compact: true })}
        ${chartCard('chartDashboardTopProducts', 'Sản phẩm bán chạy', 'Theo doanh thu, đơn đã thanh toán', { compact: true })}
      </div>
      <div class="admin-card">
        <div class="admin-section-head">
          <div>
            <h2>Đơn hàng gần đây</h2>
            <p class="caption muted">${esc(rangeLabel())}</p>
          </div>
          <button class="btn btn--secondary btn--small" data-admin-add="orders" type="button">Thêm đơn hàng</button>
        </div>
        ${tableMarkup(recent, CONFIG.orders.columns, 'orders')}
      </div>`;

    renderCharts('dashboard', { orders: ordersInRange, products, customers: customersInRange, transactions: transactionsInRange });
  }

  async function renderCrud(view) {
    const config = CONFIG[view];
    const rows = await loadRows(view);
    const ranged = rangeFiltered(state.rows);
    const chartMap = {
      orders: chartCard('chartOrdersStatus', 'Trạng thái đơn hàng', `${ranged.length} đơn trong kỳ`, { compact: true }),
      products: chartCard('chartProductsCategory', 'Sản phẩm theo danh mục', `${ranged.length} sản phẩm`, { compact: true }),
      transactions: chartCard('chartTransactionsCashflow', 'Dòng tiền theo ngày', rangeLabel(), { wide: true }),
      customers: chartCard('chartCustomersStatus', 'Trạng thái khách hàng', `${ranged.length} khách hàng`, { compact: true }),
      accounts: chartCard('chartAccountsRole', 'Tài khoản theo vai trò', `${ranged.length} tài khoản`, { compact: true })
    };

    adminApp.innerHTML = `
      ${sourceNotice()}
      <div class="chart-grid chart-grid--single">${chartMap[view] || ''}</div>
      <div class="admin-card">
        <div class="admin-section-head">
          <div>
            <h2>${esc(config.title)}</h2>
            <p class="caption muted">${esc(rangeLabel())}</p>
          </div>
          ${toolbar(view)}
        </div>
        ${tableMarkup(rows, config.columns, view)}
      </div>`;

    renderCharts(view, { rows: ranged, products: ranged });
  }

  async function renderSettings() {
    const settings = await api('/settings');
    state.settings = settings;
    adminApp.innerHTML = `
      <div class="admin-card brand-settings">
        <div class="admin-section-head">
          <div>
            <h2>Nhận diện thương hiệu</h2>
            <p class="caption muted">Thay đổi tên, màu sắc và logo được dùng trên storefront lẫn Admin.</p>
          </div>
        </div>
        <form id="brandSettingsForm" class="brand-settings__form">
          <div class="field">
            <label for="brandName">Tên thương hiệu</label>
            <input class="input" id="brandName" name="brand_name" maxlength="60" value="${esc(settings.brand_name)}" required>
          </div>
          <div class="field">
            <label for="brandColor">Màu chủ đạo</label>
            <div class="brand-settings__color-row">
              <input id="brandColor" name="primary_color" type="color" value="${esc(settings.primary_color)}" aria-label="Chọn màu chủ đạo">
              <input class="input" id="brandColorHex" value="${esc(settings.primary_color)}" pattern="#[0-9a-fA-F]{6}" aria-label="Mã màu hex">
            </div>
          </div>
          <div class="field field--full">
            <label for="brandLogoFile">Logo</label>
            <input id="brandLogoUrl" name="logo_url" type="hidden" value="${esc(settings.logo_url || '')}">
            <div class="brand-settings__logo">
              <div class="admin-image-preview" data-brand-logo-preview>${settings.logo_url ? `<img src="${esc(settings.logo_url)}" alt="Logo hiện tại">` : '<span>Chưa có logo</span>'}</div>
              <div class="brand-settings__logo-actions">
                <input class="admin-image-input" id="brandLogoFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif">
                <label class="btn btn--secondary btn--small" for="brandLogoFile">Chọn logo</label>
                <button class="btn btn--ghost btn--small" data-clear-brand-logo type="button" ${settings.logo_url ? '' : 'hidden'}>Gỡ logo</button>
                <span class="caption" id="brandLogoStatus" role="status">JPEG, PNG, WebP hoặc AVIF · Tối đa 5 MB</span>
              </div>
            </div>
          </div>
          <div class="field">
            <label for="brandFacebook">Liên kết Facebook</label>
            <input class="input" id="brandFacebook" name="facebook_url" type="url" maxlength="2048" value="${esc(settings.facebook_url || '')}" placeholder="https://facebook.com/ten-trang">
          </div>
          <div class="field">
            <label for="brandInstagram">Liên kết Instagram</label>
            <input class="input" id="brandInstagram" name="instagram_url" type="url" maxlength="2048" value="${esc(settings.instagram_url || '')}" placeholder="https://instagram.com/ten-tai-khoan">
          </div>
          <div class="brand-settings__footer">
            <p class="caption muted">Liên kết mạng xã hội sẽ hiển thị ở footer và khu vực Combo.</p>
            <button class="btn btn--primary" type="submit">Lưu thay đổi</button>
          </div>
        </form>
      </div>`;
  }

  function localDateTime(value) {
    const date = value ? new Date(value) : new Date(Date.now() + 2 * 60 * 60 * 1000);
    if (Number.isNaN(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  async function openOrderDetails(id) {
    adminModalRoot.innerHTML = '<div class="admin-card admin-loading" role="status"><span class="spinner" aria-hidden="true"></span><span>Đang tải đơn hàng…</span></div>';
    adminModalBackdrop.classList.add('is-open');
    try {
      const order = await api(`/orders/${encodeURIComponent(id)}`);
      const role = state.session?.user?.role;
      const isAdmin = role === 'admin';
      const canManage = isAdmin || order.assigned_to === state.session?.user?.id;
      const status = order.delivery_status || 'waiting';
      const nextAction = {
        scheduled: ['in_transit', 'Bắt đầu giao'],
        in_transit: ['arrived', 'Đã đến nơi'],
        arrived: ['delivered', 'Xác nhận giao thành công']
      }[status];
      const events = order.delivery_events || [];
      adminModalRoot.innerHTML = `
        <div class="modal__header">
          <div>
            <p class="eyebrow">Mã đơn ${esc(order.id)}</p>
            <h2 class="modal__title">Chi tiết đơn hàng</h2>
          </div>
          <button class="cookie-banner__close" data-close-admin-modal type="button" aria-label="Đóng">×</button>
        </div>
        <div class="modal__body order-admin-details">
          <div class="order-admin-details__grid">
            <section>
              <h3>Khách hàng</h3>
              <dl>
                <dt>Người nhận</dt><dd>${esc(order.customer_name || '—')}</dd>
                <dt>Email</dt><dd>${order.customer_email ? `<a href="mailto:${esc(order.customer_email)}">${esc(order.customer_email)}</a>` : '—'}</dd>
                <dt>Số điện thoại</dt><dd>${order.customer_phone ? `<a href="tel:${esc(order.customer_phone)}">${esc(order.customer_phone)}</a>` : '—'}</dd>
                <dt>Địa chỉ</dt><dd>${order.shipping_address ? `<a href="${addressMapUrl(order.shipping_address)}" target="_blank" rel="noopener noreferrer">${esc(order.shipping_address)}</a>` : '—'}</dd>
                <dt>Ghi chú</dt><dd>${esc(order.order_note || '—')}</dd>
              </dl>
            </section>
            <section>
              <h3>Giao hàng</h3>
              <dl>
                <dt>Tiến trình</dt><dd>${esc(DELIVERY_LABELS[status] || status)}</dd>
                <dt>Người phụ trách</dt><dd>${esc(order.assigned_name || 'Chưa nhận')}</dd>
                <dt>Dự kiến</dt><dd>${esc(order.estimated_delivery_at ? formatDate(order.estimated_delivery_at) : 'Chưa hẹn')}</dd>
                <dt>Trạng thái đơn</dt><dd>${esc(statusLabel(order.status))}</dd>
              </dl>
            </section>
          </div>
          <section>
            <h3>Sản phẩm · ${money(order.total)}</h3>
            ${(order.items || []).map((item) => `<div class="summary-row"><span>${esc(item.name)} × ${Number(item.quantity) || 0}</span><span>${money(Number(item.price) * Number(item.quantity))}</span></div>`).join('') || '<p class="caption muted">Đơn hàng chưa có sản phẩm chi tiết.</p>'}
          </section>
          <section>
            <h3>Lịch sử giao hàng</h3>
            <ol class="delivery-timeline">${events.map((event) => `<li class="delivery-timeline__item ${event.delivery_status === status ? 'is-current' : ''}"><span class="delivery-timeline__dot" aria-hidden="true"></span><div><strong>${esc(DELIVERY_LABELS[event.delivery_status] || event.delivery_status)}</strong><p>${esc(event.actor_name || 'Hệ thống')} · ${esc(formatDate(event.created_at))}${event.estimated_delivery_at ? ` · Dự kiến ${esc(formatDate(event.estimated_delivery_at))}` : ''}</p></div></li>`).join('')}</ol>
          </section>
          <section class="order-admin-details__actions">
            ${status === 'waiting' && !order.assigned_to ? `<button class="btn btn--primary" data-order-claim="${esc(order.id)}" type="button">Nhận phụ trách đơn</button>` : ''}
            ${status === 'accepted' && canManage || status === 'scheduled' && canManage ? `
              <form id="adminDeliveryScheduleForm" data-order-id="${esc(order.id)}">
                <div class="field"><label for="adminDeliveryEta">Thời gian giao dự kiến</label><input class="input" id="adminDeliveryEta" name="estimated_delivery_at" type="datetime-local" value="${esc(localDateTime(order.estimated_delivery_at))}" required></div>
                <button class="btn btn--secondary" type="submit">${status === 'scheduled' ? 'Cập nhật lịch hẹn' : 'Xác nhận lịch giao'}</button>
              </form>` : ''}
            ${nextAction && canManage ? `<button class="btn btn--primary" data-order-delivery="${esc(order.id)}" data-next-status="${nextAction[0]}" type="button">${esc(nextAction[1])}</button>` : ''}
            ${order.assigned_to && !canManage ? `<p class="caption muted">Đơn hàng này đang do ${esc(order.assigned_name || 'nhân viên khác')} phụ trách.</p>` : ''}
            ${status === 'delivered' ? '<p class="caption">Đơn hàng đã giao thành công.</p>' : ''}
          </section>
        </div>`;
    } catch (error) {
      adminModalRoot.innerHTML = `<div class="modal__header"><h2 class="modal__title">Không thể tải đơn hàng</h2><button class="cookie-banner__close" data-close-admin-modal type="button" aria-label="Đóng">×</button></div><div class="modal__body"><p class="muted">${esc(error.message)}</p></div>`;
    }
  }

  async function claimOrder(id, button) {
    if (button) button.disabled = true;
    try {
      await api(`/orders/${encodeURIComponent(id)}/claim`, { method: 'POST' });
      showAdminToast('Bạn đã nhận phụ trách đơn hàng.', 'success');
      renderView();
      await openOrderDetails(id);
    } catch (error) {
      showAdminToast(error.message, 'error');
      await openOrderDetails(id);
    } finally {
      if (button?.isConnected) button.disabled = false;
    }
  }

  async function updateDelivery(id, status, estimatedDeliveryAt) {
    try {
      await api(`/orders/${encodeURIComponent(id)}/delivery`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          estimated_delivery_at: estimatedDeliveryAt || null
        })
      });
      showAdminToast('Đã cập nhật tiến trình giao hàng.', 'success');
      renderView();
      await openOrderDetails(id);
    } catch (error) {
      showAdminToast(error.message, 'error');
    }
  }

  async function uploadBrandLogo(input) {
    const file = input.files?.[0];
    const form = document.getElementById('brandSettingsForm');
    const status = document.getElementById('brandLogoStatus');
    if (!file || !form || !status) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      status.textContent = 'Chọn ảnh JPEG, PNG, WebP hoặc AVIF có dung lượng tối đa 5 MB.';
      input.value = '';
      return;
    }

    status.textContent = 'Đang tải logo lên…';
    try {
      const uploaded = await api('/uploads/brand-logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Image-Content-Type': file.type
        },
        body: file
      });
      const oldUpload = form.dataset.uploadedLogoPath;
      if (oldUpload && oldUpload !== uploaded.path) {
        await api('/uploads/brand-logo', { method: 'DELETE', body: JSON.stringify({ path: oldUpload }) });
      }
      form.dataset.uploadedLogoPath = uploaded.path;
      form.elements.logo_url.value = uploaded.publicUrl;
      adminApp.querySelector('[data-brand-logo-preview]').innerHTML = `<img src="${esc(uploaded.publicUrl)}" alt="Logo mới">`;
      adminApp.querySelector('[data-clear-brand-logo]').hidden = false;
      status.textContent = 'Logo đã tải lên. Nhấn “Lưu thay đổi” để áp dụng.';
    } catch (error) {
      status.textContent = error.message;
      showAdminToast(error.message, 'error');
    }
  }

  async function saveBrandSettings(form) {
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const oldUrl = state.settings?.logo_url || '';
      const settings = await api('/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          brand_name: form.elements.brand_name.value,
          primary_color: form.elements.primary_color.value,
          logo_url: form.elements.logo_url.value,
          facebook_url: form.elements.facebook_url.value,
          instagram_url: form.elements.instagram_url.value
        })
      });
      state.settings = settings;
      window.Zenvora.applyBrand(settings);
      const oldPath = storagePathFromUrl(oldUrl);
      const newPath = storagePathFromUrl(settings.logo_url);
      if (oldPath.startsWith('brand/') && oldPath !== newPath) {
        await api('/uploads/brand-logo', { method: 'DELETE', body: JSON.stringify({ path: oldPath }) });
      }
      showAdminToast('Đã cập nhật nhận diện thương hiệu.', 'success');
      await renderView();
    } catch (error) {
      showAdminToast(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async function renderView() {
    if (adminShell.classList.contains('is-hidden')) return;
    destroyCharts();
    let view = location.hash.replace(/^#/, '') || (state.session?.user?.role === 'staff' ? 'orders' : 'dashboard');
    if (state.session?.user?.role === 'staff' && view !== 'orders') view = 'orders';
    if (!CONFIG[view]) view = 'dashboard';
    state.view = view;
    adminPageTitle.dataset.eyebrow = view.toUpperCase();
    adminPageTitle.textContent = CONFIG[view]?.title || 'Tổng quan';
    document.querySelectorAll('.admin-nav__item').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.view === view);
    });
    const search = document.getElementById('adminSearch');
    if (search) search.value = state.search;
    if (adminRange) adminRange.value = state.range;
    updateSource();

    adminApp.innerHTML = '<div class="admin-card admin-loading" role="status" aria-live="polite"><span class="spinner" aria-hidden="true"></span><div class="admin-loading__skeleton" aria-hidden="true"><span></span><span></span><span></span></div><span>Đang tải dữ liệu…</span></div>';
    try {
      if (view === 'dashboard') await renderDashboard();
      else if (view === 'settings') await renderSettings();
      else await renderCrud(view);
    } catch (error) {
      adminApp.innerHTML = `<div class="admin-card"><div class="empty-state"><h3>Không thể tải dữ liệu</h3><p class="muted">${esc(error.message)}</p></div></div>`;
      showAdminToast(error.message, 'error');
    }
  }

  function fieldValue(row, field) {
    if (!row) {
      if (field.name === 'status') return field.options?.[0] || 'active';
      if (field.name === 'role') return field.options?.[0] || 'customer';
      if (field.type === 'category') return state.categories[0]?.name || '';
      return '';
    }
    const value = row[field.name];
    if (field.boolean) return value ? 'true' : 'false';
    return value == null ? '' : value;
  }

  function storagePathFromUrl(value) {
    const match = String(value || '').match(/\/storage\/v1\/object\/public\/[^/]+\/(.+)$/);
    if (!match) return '';
    try { return decodeURIComponent(match[1]); } catch (error) { return match[1]; }
  }

  async function openForm(table, id) {
    const config = CONFIG[table];
    const row = id ? state.rows.find((item) => item.id === id) : null;
    const fields = config.fields.filter((field) => !field.autoGenerated && (!field.createOnly || !row));
    let categoryOptions = state.categories;
    if (table === 'products') {
      try {
        const rows = await api('/categories');
        if (Array.isArray(rows)) state.categories = categoryOptions = rows;
      } catch (error) {
        showAdminToast('Không thể tải danh mục sản phẩm.', 'error');
      }
    }

    adminModalRoot.innerHTML = `
      <div class="modal__header">
        <div>
          <p class="eyebrow">${esc(config.title)}</p>
          <h2 class="modal__title">${row ? `Sửa ${esc(config.singular)}` : `Thêm ${esc(config.singular)}`}</h2>
        </div>
        <button class="cookie-banner__close" data-close-admin-modal type="button" aria-label="Đóng">×</button>
      </div>
      <form class="modal__body" id="adminCrudForm" data-table="${esc(table)}" data-id="${esc(row?.id || '')}" data-original-image-url="${esc(row?.image_url || '')}" data-original-image-path="${esc(storagePathFromUrl(row?.image_url))}">
        <p class="caption form-required-note"><span class="form-required-mark" aria-hidden="true">*</span> Trường bắt buộc; các mục còn lại không bắt buộc.</p>
        <div class="form-grid">
          ${fields.map((field) => `
            <div class="field ${field.full || ['textarea', 'image'].includes(field.type) ? 'field--full' : ''}">
              <label for="field-${esc(field.name)}">${esc(field.label)}${field.required ? ' <span class="form-required-mark" aria-hidden="true">*</span>' : ''}</label>
              ${field.type === 'select' || field.type === 'category' ? `
                <select id="field-${esc(field.name)}" name="${esc(field.name)}" ${field.required ? 'required' : ''}>
                  ${field.type === 'category' ? `<option value="" disabled ${fieldValue(row, field) ? '' : 'selected'}>Chọn danh mục</option>` : ''}
                  ${(field.type === 'category' ? categoryOptions.map((category) => category.name) : field.options).map((option) => `<option value="${esc(option)}" ${String(fieldValue(row, field)) === String(option) ? 'selected' : ''}>${esc(optionLabel(option))}</option>`).join('')}
                </select>` : ''}
              ${field.type === 'textarea' ? `<textarea id="field-${esc(field.name)}" name="${esc(field.name)}" ${field.required ? 'required' : ''}>${esc(fieldValue(row, field))}</textarea>` : ''}
              ${field.type === 'text' || field.type === 'email' || field.type === 'number' ? `<input class="input" id="field-${esc(field.name)}" name="${esc(field.name)}" type="${esc(field.type)}" value="${esc(fieldValue(row, field))}" ${field.required ? 'required' : ''}>` : ''}
              ${field.type === 'image' ? `
                <input type="hidden" id="field-${esc(field.name)}" name="${esc(field.name)}" value="${esc(fieldValue(row, field))}">
                <div class="admin-image-picker">
                  <div class="admin-image-preview" data-image-preview>${fieldValue(row, field) ? `<img src="${esc(fieldValue(row, field))}" alt="Ảnh xem trước sản phẩm">` : '<span>Chưa có ảnh</span>'}</div>
                  <div class="admin-image-picker__actions">
                    <label class="btn btn--secondary btn--small" for="field-image-file">Chọn ảnh</label>
                    <input class="admin-image-input" id="field-image-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-product-image-file>
                    <button class="btn btn--ghost btn--small" data-remove-product-image type="button" ${fieldValue(row, field) ? '' : 'hidden'}>Xóa ảnh</button>
                  </div>
                  <p class="caption" data-image-upload-status role="status">JPEG, PNG, WebP hoặc AVIF · Tối đa 5 MB</p>
                </div>` : ''}
              ${field.hint ? `<small class="caption">${esc(field.hint)}</small>` : ''}
            </div>`).join('')}
        </div>
        <div class="modal__footer">
          <button class="btn btn--secondary" data-close-admin-modal type="button">Hủy</button>
          <button class="btn btn--primary" type="submit">Lưu</button>
        </div>
      </form>`;
    adminModalBackdrop.classList.add('is-open');
    const form = adminModalRoot.querySelector('#adminCrudForm');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      saveForm(form);
    });
    adminModalRoot.querySelector('input:not([type="hidden"]), select, textarea')?.focus();
  }

  function closeForm(options = {}) {
    const form = adminModalRoot.querySelector('#adminCrudForm');
    const uploadedPath = form?.dataset.uploadedImagePath;
    if (uploadedPath && !options.keepUploaded && uploadedPath !== form.dataset.originalImagePath) {
      api('/uploads/product-image', { method: 'DELETE', body: JSON.stringify({ path: uploadedPath }) }).catch(() => {});
    }
    if (form?.dataset.previewObjectUrl) URL.revokeObjectURL(form.dataset.previewObjectUrl);
    adminModalBackdrop.classList.remove('is-open');
    adminModalRoot.innerHTML = '';
  }

  async function uploadProductImage(input) {
    const file = input.files?.[0];
    const form = input.closest('#adminCrudForm');
    if (!file || !form) return;
    const status = form.querySelector('[data-image-upload-status]');
    const preview = form.querySelector('[data-image-preview]');
    const previewUrl = URL.createObjectURL(file);
    if (form.dataset.previewObjectUrl) URL.revokeObjectURL(form.dataset.previewObjectUrl);
    form.dataset.previewObjectUrl = previewUrl;
    preview.innerHTML = `<img src="${previewUrl}" alt="Ảnh xem trước sản phẩm">`;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      status.textContent = 'Tệp không đúng định dạng ảnh được hỗ trợ.';
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      status.textContent = 'Ảnh vượt quá giới hạn 5 MB.';
      input.value = '';
      return;
    }

    const submit = form.querySelector('[type="submit"]');
    form.dataset.uploadingImage = 'true';
    if (submit) submit.disabled = true;
    status.textContent = 'Đang tải ảnh lên…';
    try {
      const uploaded = await api('/uploads/product-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Image-Content-Type': file.type
        },
        body: file
      });
      if (!form.isConnected) {
        await api('/uploads/product-image', { method: 'DELETE', body: JSON.stringify({ path: uploaded.path }) });
        return;
      }
      const previousUpload = form.dataset.uploadedImagePath;
      const originalPath = form.dataset.originalImagePath;
      if (previousUpload && previousUpload !== originalPath && previousUpload !== uploaded.path) {
        api('/uploads/product-image', { method: 'DELETE', body: JSON.stringify({ path: previousUpload }) }).catch(() => {});
      }
      form.elements.image_url.value = uploaded.publicUrl;
      form.dataset.uploadedImagePath = uploaded.path;
      URL.revokeObjectURL(form.dataset.previewObjectUrl);
      form.dataset.previewObjectUrl = '';
      preview.innerHTML = `<img src="${esc(uploaded.publicUrl)}" alt="Ảnh xem trước sản phẩm">`;
      form.querySelector('[data-remove-product-image]').hidden = false;
      status.textContent = 'Ảnh đã sẵn sàng.';
    } catch (error) {
      if (form.isConnected) {
        preview.innerHTML = '<span>Ảnh tải lên thất bại</span>';
        status.textContent = error.message || 'Không thể tải ảnh lên. Vui lòng thử lại.';
        showAdminToast(status.textContent, 'error');
      }
    } finally {
      if (form.isConnected) {
        delete form.dataset.uploadingImage;
        if (submit) submit.disabled = false;
      }
    }
  }

  adminModalRoot.addEventListener('change', (event) => {
    if (event.target.matches('[data-product-image-file]')) uploadProductImage(event.target);
  });

  adminModalRoot.addEventListener('click', (event) => {
    const removeButton = event.target.closest('[data-remove-product-image]');
    if (!removeButton) return;
    const form = removeButton.closest('#adminCrudForm');
    form.elements.image_url.value = '';
    form.querySelector('[data-product-image-file]').value = '';
    form.querySelector('[data-image-preview]').innerHTML = '<span>Chưa có ảnh</span>';
    form.querySelector('[data-image-upload-status]').textContent = 'Ảnh sẽ được gỡ khi lưu sản phẩm.';
    removeButton.hidden = true;
    if (form.dataset.previewObjectUrl) URL.revokeObjectURL(form.dataset.previewObjectUrl);
    form.dataset.previewObjectUrl = '';
  });

  async function saveForm(form) {
    const table = form.dataset.table;
    const id = form.dataset.id;
    const config = CONFIG[table];
    const payload = {};
    if (form.dataset.uploadingImage === 'true') {
      showAdminToast('Vui lòng đợi ảnh tải xong.', 'error');
      return;
    }

    config.fields.forEach((field) => {
      if (field.autoGenerated || (field.createOnly && id)) return;
      const element = form.elements[field.name];
      if (!element) return;
      let value = element.value;
      if (field.type === 'number') {
        if (value === '') {
          if (field.name === 'compare_at_price') payload[field.name] = null;
          return;
        }
        value = Number(value);
      }
      if (field.boolean) value = value === 'true';
      payload[field.name] = value;
    });

    if (table === 'accounts' && !id && !payload.password) payload.password = 'demo123';
    if (!id && !payload.id) {
      const prefix = { products: 'p', orders: 'CW', customers: 'c', transactions: 'txn', accounts: 'u', categories: 'cat' }[table] || 'id';
      payload.id = `${prefix}-${Date.now().toString(36)}`;
    }
    if (table === 'products' && !id) {
      if (!payload.image_url) payload.image_url = img(`craftwork-${payload.id}`);
      if (!payload.slug) {
        payload.slug = String(payload.name || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `san-pham-${Date.now().toString(36)}`;
      }
    }
    if (table === 'products' && !payload.image_url) payload.gallery = [];

    const path = id
      ? `${config.path}/${encodeURIComponent(id)}`
      : table === 'orders' ? `${config.path}/manual` : config.path;
    const button = form.querySelector('[type="submit"]');
    const originalImagePath = form.dataset.originalImagePath;
    const uploadedImagePath = form.dataset.uploadedImagePath;
    const imageChanged = table === 'products' && String(payload.image_url || '') !== String(form.dataset.originalImageUrl || '');
    button.disabled = true;
    try {
      await api(path, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
      closeForm({ keepUploaded: Boolean(payload.image_url && uploadedImagePath) });
      if (imageChanged && originalImagePath && originalImagePath !== uploadedImagePath) {
        await api('/uploads/product-image', { method: 'DELETE', body: JSON.stringify({ path: originalImagePath }) }).catch(() => {});
      }
      showAdminToast(`Đã lưu ${config.singular}`, 'success');
      renderView();
    } catch (error) {
      showAdminToast(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async function deleteRow(table, id) {
    if (!window.confirm(`Xóa ${CONFIG[table].singular} này?`)) return;
    try {
      const row = state.rows.find((item) => item.id === id);
      await api(`${CONFIG[table].path}/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const imagePath = table === 'products' ? storagePathFromUrl(row?.image_url) : '';
      if (imagePath) await api('/uploads/product-image', { method: 'DELETE', body: JSON.stringify({ path: imagePath }) }).catch(() => {});
      showAdminToast(`Đã xóa ${CONFIG[table].singular}`, 'success');
      renderView();
    } catch (error) {
      showAdminToast(error.message, 'error');
    }
  }

  function showAdminToast(message, type) {
    document.querySelectorAll('.toast').forEach((item) => item.remove());
    const toast = document.createElement('div');
    toast.className = `toast toast--${type || 'success'}`;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    document.body.appendChild(toast);
    const timer = window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 240);
    }, 2600);
    toast.addEventListener('click', () => {
      window.clearTimeout(timer);
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 240);
    });
  }

  function openPasswordChangeForm() {
    adminModalRoot.innerHTML = `
      <div class="modal__header">
        <div>
          <p class="eyebrow">Tài khoản của bạn</p>
          <h2 class="modal__title">Đổi mật khẩu</h2>
        </div>
        <button class="cookie-banner__close" data-close-admin-modal type="button" aria-label="Đóng">×</button>
      </div>
      <form class="modal__body" id="adminPasswordChangeForm">
        <p class="muted">Chỉ mật khẩu của tài khoản đang đăng nhập sẽ được thay đổi.</p>
        <div class="field">
          <label for="adminCurrentPassword">Mật khẩu hiện tại</label>
          <input class="input" id="adminCurrentPassword" name="currentPassword" type="password" autocomplete="current-password" required>
        </div>
        <div class="field">
          <label for="adminNewPassword">Mật khẩu mới</label>
          <input class="input" id="adminNewPassword" name="newPassword" type="password" minlength="8" autocomplete="new-password" required>
        </div>
        <div class="field">
          <label for="adminConfirmPassword">Nhập lại mật khẩu mới</label>
          <input class="input" id="adminConfirmPassword" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required>
        </div>
        <div class="modal__footer">
          <button class="btn btn--secondary" data-close-admin-modal type="button">Hủy</button>
          <button class="btn btn--primary" type="submit">Cập nhật mật khẩu</button>
        </div>
      </form>`;
    adminModalBackdrop.classList.add('is-open');
    adminModalRoot.querySelector('#adminCurrentPassword')?.focus();
  }

  async function changeOwnPassword(form) {
    const newPassword = form.elements.newPassword.value;
    if (newPassword !== form.elements.confirmPassword.value) {
      showAdminToast('Mật khẩu mới nhập lại chưa khớp.', 'error');
      form.elements.confirmPassword.focus();
      return;
    }

    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      await api('/auth/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: form.elements.currentPassword.value,
          newPassword
        })
      });
      closeForm();
      showAdminToast('Đã đổi mật khẩu cho tài khoản của bạn.', 'success');
    } catch (error) {
      showAdminToast(error.message, 'error');
    } finally {
      if (form.isConnected) button.disabled = false;
    }
  }

  async function downloadReport(type) {
    if (location.protocol === 'file:') {
      showAdminToast('Cần chạy server để xuất báo cáo Excel.', 'error');
      return;
    }
    const { from, to } = rangeDates();
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const headers = {};
    if (state.session?.token) headers.Authorization = `Bearer ${state.session.token}`;

    try {
      const response = await fetch(`/api/reports/export/${type}?${params.toString()}`, { headers });
      if (!response.ok) {
        let message = 'Không thể xuất báo cáo';
        try {
          const payload = await response.json();
          if (payload.error) message = payload.error;
        } catch (error) {}
        throw new Error(message);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bao-cao-${type}-${localISO(new Date())}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (response.headers.get('X-Data-Source') === 'demo') {
        showAdminToast('Đã xuất báo cáo.');
      } else {
        showAdminToast('Đã xuất báo cáo Excel.');
      }
    } catch (error) {
      showAdminToast(error.message, 'error');
    }
  }

  document.getElementById('adminLoginForm').addEventListener('submit', login);
  document.getElementById('adminLogout').addEventListener('click', () => {
    logout();
  });
  adminMenuToggle.addEventListener('click', () => {
    setAdminSidebarCollapsed(!isAdminSidebarCollapsed);
    lastAdminShellWidth = adminShell.clientWidth;
  });
  adminShell.addEventListener('click', (event) => {
    if (isAdminSidebarCompact && !isAdminSidebarCollapsed && event.target === adminShell) {
      setAdminSidebarCollapsed(true);
      lastAdminShellWidth = adminShell.clientWidth;
    }
  });
  document.getElementById('adminTheme').addEventListener('click', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  });
  document.getElementById('adminChangePassword').addEventListener('click', openPasswordChangeForm);

  adminApp.addEventListener('input', (event) => {
    if (event.target.id === 'brandColor') {
      document.getElementById('brandColorHex').value = event.target.value;
    } else if (event.target.id === 'brandColorHex' && /^#[0-9a-f]{6}$/i.test(event.target.value)) {
      document.getElementById('brandColor').value = event.target.value;
    }
  });

  adminApp.addEventListener('change', (event) => {
    if (event.target.id === 'brandLogoFile') uploadBrandLogo(event.target);
  });

  document.querySelectorAll('.admin-nav__item').forEach((button) => {
    button.addEventListener('click', () => {
      go(button.dataset.view);
    });
  });

  document.getElementById('adminSearch').addEventListener('input', (event) => {
    state.search = event.target.value.trim();
    renderView();
  });

  if (adminRange) {
    adminRange.addEventListener('change', (event) => {
      state.range = event.target.value;
      writeString(RANGE_KEY, state.range);
      renderView();
    });
  }

  document.addEventListener('click', (event) => {
    const close = event.target.closest('[data-close-admin-modal]');
    if (close) closeForm();

    const orderDetails = event.target.closest('[data-order-details]');
    if (orderDetails) {
      openOrderDetails(orderDetails.dataset.orderDetails);
      return;
    }

    const claim = event.target.closest('[data-order-claim]');
    if (claim) {
      claimOrder(claim.dataset.orderClaim, claim);
      return;
    }

    const delivery = event.target.closest('[data-order-delivery]');
    if (delivery) {
      delivery.disabled = true;
      updateDelivery(delivery.dataset.orderDelivery, delivery.dataset.nextStatus);
      return;
    }

    const clearLogo = event.target.closest('[data-clear-brand-logo]');
    if (clearLogo) {
      const form = document.getElementById('brandSettingsForm');
      if (!form) return;
      const uploadedPath = form.dataset.uploadedLogoPath;
      form.elements.logo_url.value = '';
      delete form.dataset.uploadedLogoPath;
      adminApp.querySelector('[data-brand-logo-preview]').innerHTML = '<span>Chưa có logo</span>';
      clearLogo.hidden = true;
      const status = document.getElementById('brandLogoStatus');
      if (status) status.textContent = 'Logo sẽ được gỡ khi lưu thay đổi.';
      if (uploadedPath) {
        api('/uploads/brand-logo', { method: 'DELETE', body: JSON.stringify({ path: uploadedPath }) })
          .catch((error) => showAdminToast(error.message, 'error'));
      }
      return;
    }

    const add = event.target.closest('[data-admin-add]');
    if (add) {
      openForm(add.dataset.adminAdd, null);
      return;
    }

    const edit = event.target.closest('[data-edit]');
    if (edit) {
      openForm(edit.dataset.table, edit.dataset.edit);
      return;
    }

    const remove = event.target.closest('[data-delete]');
    if (remove) {
      deleteRow(remove.dataset.table, remove.dataset.delete);
      return;
    }

    const exportButton = event.target.closest('[data-export]');
    if (exportButton) {
      downloadReport(exportButton.dataset.export);
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target.id === 'brandSettingsForm') {
      event.preventDefault();
      saveBrandSettings(event.target);
    } else if (event.target.id === 'adminDeliveryScheduleForm') {
      event.preventDefault();
      const form = event.target;
      const eta = new Date(form.elements.estimated_delivery_at.value);
      if (!Number.isFinite(eta.getTime()) || eta.getTime() <= Date.now()) {
        showAdminToast('Thời gian giao dự kiến phải ở tương lai.', 'error');
        return;
      }
      const button = form.querySelector('[type="submit"]');
      button.disabled = true;
      updateDelivery(form.dataset.orderId, 'scheduled', eta.toISOString())
        .finally(() => {
          if (button.isConnected) button.disabled = false;
        });
    } else if (event.target.id === 'adminPasswordChangeForm') {
      event.preventDefault();
      changeOwnPassword(event.target);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeForm();
    }
  });

  adminModalBackdrop.addEventListener('click', (event) => {
    if (event.target === adminModalBackdrop) closeForm();
  });

  window.addEventListener('hashchange', renderView);

  window.addEventListener('storage', (event) => {
    if (event.key !== SESSION_KEY) return;
    state.session = readJSON(SESSION_KEY, null);
    if (['admin', 'staff'].includes(state.session?.user?.role)) init();
    else showLogin();
  });

  const loaderFallback = window.setTimeout(() => window.Zenvora?.hideAppLoader(), 8000);
  Promise.allSettled([window.Zenvora?.ready, init()])
    .then((results) => {
      if (results[1].status === 'rejected') {
        console.error('Không thể khởi tạo hệ thống quản trị:', results[1].reason);
        showLogin('Không thể tải khu vực quản trị. Vui lòng tải lại trang.');
      }
    })
    .finally(() => {
      window.clearTimeout(loaderFallback);
      window.Zenvora?.hideAppLoader();
    });
})();
