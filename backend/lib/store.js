const img = (seed) => `https://picsum.photos/seed/${seed}/800/800`;
const gallery = (seed) => [img(seed), img(`${seed}-2`), img(`${seed}-3`), img(`${seed}-4`)];
const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

const products = [
  {
    id: 'p-01',
    name: 'Atlas UI Kit',
    slug: 'atlas-ui-kit',
    category: 'UI Kits',
    price: 49,
    compare_at_price: 69,
    image_url: img('craftwork-atlas'),
    gallery: gallery('craftwork-atlas'),
    description: 'A precise component library for product teams who care about the details. 180 responsive layers, typed tokens, and documented variants.',
    badge: 'Bestseller',
    featured: true,
    rating: 4.9,
    reviews: 312,
    stock: 128,
    created_at: '2026-01-12T09:00:00.000Z'
  },
  {
    id: 'p-02',
    name: 'Monograph Mockups',
    slug: 'monograph-mockups',
    category: 'Mockups',
    price: 29,
    compare_at_price: 39,
    image_url: img('craftwork-monograph'),
    gallery: gallery('craftwork-monograph'),
    description: 'Twelve editorial device scenes with clean shadows and editable screens, built for showcasing digital work with restraint.',
    badge: 'New',
    featured: true,
    rating: 4.8,
    reviews: 186,
    stock: 94,
    created_at: '2026-02-03T11:30:00.000Z'
  },
  {
    id: 'p-03',
    name: 'Gridline Icons',
    slug: 'gridline-icons',
    category: 'Icons',
    price: 19,
    compare_at_price: null,
    image_url: img('craftwork-gridline'),
    gallery: gallery('craftwork-gridline'),
    description: 'A 320-icon geometric set on a 24px grid. Two stroke weights, pixel-aligned corners, and consistent optical balance.',
    badge: '',
    featured: true,
    rating: 4.7,
    reviews: 244,
    stock: 210,
    created_at: '2026-01-28T15:20:00.000Z'
  },
  {
    id: 'p-04',
    name: 'Editorial Type Pair',
    slug: 'editorial-type-pair',
    category: 'Type',
    price: 39,
    compare_at_price: 49,
    image_url: img('craftwork-editorial'),
    gallery: gallery('craftwork-editorial'),
    description: 'A humanist display and text pairing with tight editorial spacing, multilingual glyphs, and variable weights.',
    badge: 'Pro',
    featured: false,
    rating: 4.9,
    reviews: 98,
    stock: 76,
    created_at: '2026-03-11T08:10:00.000Z'
  },
  {
    id: 'p-05',
    name: 'Notebook System',
    slug: 'notebook-system',
    category: 'UI Kits',
    price: 59,
    compare_at_price: null,
    image_url: img('craftwork-notebook'),
    gallery: gallery('craftwork-notebook'),
    description: 'A calm dashboard system with data-dense tables, filter patterns, and a complete light and dark component set.',
    badge: '',
    featured: true,
    rating: 4.6,
    reviews: 157,
    stock: 61,
    created_at: '2026-02-19T10:45:00.000Z'
  },
  {
    id: 'p-06',
    name: 'Studio Scene Mocks',
    slug: 'studio-scene-mocks',
    category: 'Mockups',
    price: 35,
    compare_at_price: 45,
    image_url: img('craftwork-studio'),
    gallery: gallery('craftwork-studio'),
    description: 'Soft studio compositions for brand presentations: paper, glass, and hardware arranged with gallery-quiet balance.',
    badge: 'Bestseller',
    featured: true,
    rating: 4.8,
    reviews: 203,
    stock: 88,
    created_at: '2026-01-06T13:05:00.000Z'
  },
  {
    id: 'p-07',
    name: 'Signal Icon Set',
    slug: 'signal-icon-set',
    category: 'Icons',
    price: 24,
    compare_at_price: null,
    image_url: img('craftwork-signal'),
    gallery: gallery('craftwork-signal'),
    description: 'Interface essentials with rounded terminals and generous apertures, tuned for small sizes and dense navigation.',
    badge: '',
    featured: false,
    rating: 4.5,
    reviews: 121,
    stock: 164,
    created_at: '2026-03-02T16:40:00.000Z'
  },
  {
    id: 'p-08',
    name: 'Formwork Components',
    slug: 'formwork-components',
    category: 'UI Kits',
    price: 45,
    compare_at_price: 55,
    image_url: img('craftwork-formwork'),
    gallery: gallery('craftwork-formwork'),
    description: 'Forms, validation states, and checkout flows assembled into a practical library for high-converting interfaces.',
    badge: 'Pro',
    featured: false,
    rating: 4.7,
    reviews: 89,
    stock: 73,
    created_at: '2026-02-24T07:55:00.000Z'
  },
  {
    id: 'p-09',
    name: 'Poster Studies',
    slug: 'poster-studies',
    category: 'Inspiration',
    price: 15,
    compare_at_price: null,
    image_url: img('craftwork-posters'),
    gallery: gallery('craftwork-posters'),
    description: 'A reference archive of 60 typographic posters, color studies, and grid experiments with annotated breakdowns.',
    badge: '',
    featured: false,
    rating: 4.4,
    reviews: 67,
    stock: 240,
    created_at: '2026-03-18T12:15:00.000Z'
  },
  {
    id: 'p-10',
    name: 'Chrome Frame Kit',
    slug: 'chrome-frame-kit',
    category: 'Mockups',
    price: 32,
    compare_at_price: null,
    image_url: img('craftwork-chrome'),
    gallery: gallery('craftwork-chrome'),
    description: 'Thin browser frames and floating windows for clean product shots, with editable chrome and transparent exports.',
    badge: 'New',
    featured: false,
    rating: 4.6,
    reviews: 112,
    stock: 135,
    created_at: '2026-03-25T09:35:00.000Z'
  }
];

const customers = [
  { id: 'c-01', name: 'Ava Thompson', email: 'ava@northstudio.co', phone: '+1 415 555 0142', status: 'active', orders: 3, total_spent: 587, created_at: daysAgo(330) },
  { id: 'c-02', name: 'Noah Vermeer', email: 'noah@fieldnotes.io', phone: '+31 20 555 0118', status: 'active', orders: 2, total_spent: 318, created_at: daysAgo(300) },
  { id: 'c-03', name: 'Mia Chen', email: 'mia@studioaxis.com', phone: '+1 646 555 0193', status: 'active', orders: 4, total_spent: 742, created_at: daysAgo(210) },
  { id: 'c-04', name: 'Leo Martins', email: 'leo@papercut.pt', phone: '+351 21 555 0176', status: 'pending', orders: 1, total_spent: 29, created_at: daysAgo(45) },
  { id: 'c-05', name: 'Iris Okafor', email: 'iris@madebylens.co', phone: '+44 20 555 0129', status: 'active', orders: 2, total_spent: 198, created_at: daysAgo(6) }
];

const orders = [
  { id: 'CW-1048', customer_id: 'c-01', customer_name: 'Ava Thompson', email: 'ava@northstudio.co', status: 'paid', total: 157, items: [{ product_id: 'p-01', name: 'Atlas UI Kit', quantity: 1, price: 49 }, { product_id: 'p-06', name: 'Studio Scene Mocks', quantity: 3, price: 36 }], created_at: daysAgo(1) },
  { id: 'CW-1047', customer_id: 'c-03', customer_name: 'Mia Chen', email: 'mia@studioaxis.com', status: 'fulfilled', total: 242, items: [{ product_id: 'p-05', name: 'Notebook System', quantity: 2, price: 59 }, { product_id: 'p-04', name: 'Editorial Type Pair', quantity: 3, price: 41.33 }], created_at: daysAgo(2) },
  { id: 'CW-1046', customer_id: 'c-02', customer_name: 'Noah Vermeer', email: 'noah@fieldnotes.io', status: 'pending', total: 68, items: [{ product_id: 'p-02', name: 'Monograph Mockups', quantity: 1, price: 29 }, { product_id: 'p-03', name: 'Gridline Icons', quantity: 2, price: 19.5 }], created_at: daysAgo(4) },
  { id: 'CW-1045', customer_id: 'c-05', customer_name: 'Iris Okafor', email: 'iris@madebylens.co', status: 'paid', total: 95, items: [{ product_id: 'p-10', name: 'Chrome Frame Kit', quantity: 1, price: 32 }, { product_id: 'p-08', name: 'Formwork Components', quantity: 1, price: 45 }, { product_id: 'p-09', name: 'Poster Studies', quantity: 1, price: 18 }], created_at: daysAgo(8) },
  { id: 'CW-1044', customer_id: 'c-04', customer_name: 'Leo Martins', email: 'leo@papercut.pt', status: 'refunded', total: 29, items: [{ product_id: 'p-02', name: 'Monograph Mockups', quantity: 1, price: 29 }], created_at: daysAgo(16) },
  { id: 'CW-1043', customer_id: 'c-03', customer_name: 'Mia Chen', email: 'mia@studioaxis.com', status: 'paid', total: 184, items: [{ product_id: 'p-01', name: 'Atlas UI Kit', quantity: 2, price: 49 }, { product_id: 'p-07', name: 'Signal Icon Set', quantity: 3, price: 28.67 }], created_at: daysAgo(25) },
  { id: 'CW-1042', customer_id: 'c-01', customer_name: 'Ava Thompson', email: 'ava@northstudio.co', status: 'fulfilled', total: 215, items: [{ product_id: 'p-05', name: 'Notebook System', quantity: 1, price: 59 }, { product_id: 'p-06', name: 'Studio Scene Mocks', quantity: 4, price: 39 }], created_at: daysAgo(35) },
  { id: 'CW-1041', customer_id: 'c-02', customer_name: 'Noah Vermeer', email: 'noah@fieldnotes.io', status: 'paid', total: 64, items: [{ product_id: 'p-03', name: 'Gridline Icons', quantity: 1, price: 19 }, { product_id: 'p-09', name: 'Poster Studies', quantity: 3, price: 15 }], created_at: daysAgo(50) }
];

const transactions = [
  { id: 'txn-01', order_id: 'CW-1048', customer_name: 'Ava Thompson', amount: 157, method: 'Visa â€¢â€¢â€¢â€¢ 4242', status: 'succeeded', created_at: daysAgo(1) },
  { id: 'txn-02', order_id: 'CW-1047', customer_name: 'Mia Chen', amount: 242, method: 'Mastercard â€¢â€¢â€¢â€¢ 5801', status: 'succeeded', created_at: daysAgo(2) },
  { id: 'txn-03', order_id: 'CW-1046', customer_name: 'Noah Vermeer', amount: 68, method: 'Visa â€¢â€¢â€¢â€¢ 1904', status: 'pending', created_at: daysAgo(4) },
  { id: 'txn-04', order_id: 'CW-1045', customer_name: 'Iris Okafor', amount: 95, method: 'Amex â€¢â€¢â€¢â€¢ 1007', status: 'succeeded', created_at: daysAgo(8) },
  { id: 'txn-05', order_id: 'CW-1044', customer_name: 'Leo Martins', amount: 29, method: 'Visa â€¢â€¢â€¢â€¢ 7621', status: 'refunded', created_at: daysAgo(16) },
  { id: 'txn-06', order_id: 'CW-1043', customer_name: 'Mia Chen', amount: 184, method: 'Mastercard â€¢â€¢â€¢â€¢ 5801', status: 'succeeded', created_at: daysAgo(25) },
  { id: 'txn-07', order_id: 'CW-1042', customer_name: 'Ava Thompson', amount: 215, method: 'Visa â€¢â€¢â€¢â€¢ 4242', status: 'succeeded', created_at: daysAgo(35) },
  { id: 'txn-08', order_id: 'CW-1041', customer_name: 'Noah Vermeer', amount: 64, method: 'Visa â€¢â€¢â€¢â€¢ 1904', status: 'succeeded', created_at: daysAgo(50) },
  { id: 'txn-09', order_id: 'CW-1040', customer_name: 'Iris Okafor', amount: 103, method: 'Amex â€¢â€¢â€¢â€¢ 1007', status: 'succeeded', created_at: daysAgo(70) },
  { id: 'txn-10', order_id: 'CW-1039', customer_name: 'Leo Martins', amount: 19, method: 'Visa â€¢â€¢â€¢â€¢ 7621', status: 'pending', created_at: daysAgo(85) }
];

const accounts = [
  { id: '00000000-0000-4000-8000-000000000001', name: 'Demo Admin', email: 'admin@demo.com', role: 'admin', status: 'active', created_at: '2025-01-01T00:00:00.000Z' },
  { id: '00000000-0000-4000-8000-000000000002', name: 'Ava Thompson', email: 'ava@northstudio.co', role: 'customer', status: 'active', created_at: daysAgo(330) },
  { id: '00000000-0000-4000-8000-000000000003', name: 'Noah Vermeer', email: 'noah@fieldnotes.io', role: 'customer', status: 'active', created_at: daysAgo(300) },
  { id: '00000000-0000-4000-8000-000000000004', name: 'Mia Chen', email: 'mia@studioaxis.com', role: 'customer', status: 'active', created_at: daysAgo(210) },
  { id: '00000000-0000-4000-8000-000000000005', name: 'Leo Martins', email: 'leo@papercut.pt', role: 'customer', status: 'active', created_at: daysAgo(45) },
  { id: '00000000-0000-4000-8000-000000000006', name: 'Iris Okafor', email: 'iris@madebylens.co', role: 'customer', status: 'active', created_at: daysAgo(6) }
];

const categories = [
  { id: 'cat-ui-kits', name: 'UI Kits', created_at: '2025-01-01T00:00:00.000Z' },
  { id: 'cat-mockups', name: 'Mockups', created_at: '2025-01-01T00:00:00.000Z' },
  { id: 'cat-icons', name: 'Icons', created_at: '2025-01-01T00:00:00.000Z' },
  { id: 'cat-type', name: 'Type', created_at: '2025-01-01T00:00:00.000Z' },
  { id: 'cat-inspiration', name: 'Inspiration', created_at: '2025-01-01T00:00:00.000Z' },
  { id: 'cat-combo', name: 'Combo', created_at: '2025-01-01T00:00:00.000Z' }
];

const descriptions = {
  'p-01': 'Bá»™ thÆ° viá»‡n component chÃ­nh xÃ¡c dÃ nh cho Ä‘á»™i ngÅ© sáº£n pháº©m coi trá»ng tiá»ƒu tiáº¿t. 180 layer responsive, token cÃ³ kiá»ƒu vÃ  biáº¿n thá»ƒ Ä‘Æ°á»£c ghi chÃº Ä‘áº§y Ä‘á»§.',
  'p-02': 'MÆ°á»i hai bá»‘i cáº£nh thiáº¿t bá»‹ biÃªn táº­p vá»›i bÃ³ng Ä‘á»• sáº¡ch vÃ  mÃ n hÃ¬nh cÃ³ thá»ƒ chá»‰nh sá»­a, phÃ¹ há»£p Ä‘á»ƒ giá»›i thiá»‡u sáº£n pháº©m sá»‘ má»™t cÃ¡ch tiáº¿t cháº¿.',
  'p-03': 'Bá»™ 320 biá»ƒu tÆ°á»£ng hÃ¬nh há»c trÃªn lÆ°á»›i 24px. Hai Ä‘á»™ dÃ y nÃ©t, gÃ³c cÄƒn pixel vÃ  cÃ¢n báº±ng quang há»c nháº¥t quÃ¡n.',
  'p-04': 'Cáº·p font display vÃ  text mang tÃ­nh nhÃ¢n vÄƒn vá»›i khoáº£ng cÃ¡ch biÃªn táº­p cháº·t cháº½, glyph Ä‘a ngÃ´n ngá»¯ vÃ  trá»ng lÆ°á»£ng biáº¿n thiÃªn.',
  'p-05': 'Há»‡ thá»‘ng dashboard Ä‘iá»m tÄ©nh vá»›i báº£ng dÃ y dá»¯ liá»‡u, máº«u bá»™ lá»c vÃ  bá»™ component sÃ¡ng/tá»‘i hoÃ n chá»‰nh.',
  'p-06': 'Bá»‘ cá»¥c studio má»m máº¡i cho thuyáº¿t trÃ¬nh thÆ°Æ¡ng hiá»‡u: giáº¥y, kÃ­nh vÃ  pháº§n cá»©ng Ä‘Æ°á»£c sáº¯p Ä‘áº·t cÃ¢n báº±ng nhÆ° trong gallery.',
  'p-07': 'Bá»™ biá»ƒu tÆ°á»£ng giao diá»‡n thiáº¿t yáº¿u vá»›i Ä‘áº§u nÃ©t bo trÃ²n vÃ  khoáº£ng má»Ÿ rá»™ng, tá»‘i Æ°u cho kÃ­ch thÆ°á»›c nhá» vÃ  Ä‘iá»u hÆ°á»›ng dÃ y.',
  'p-08': 'Form, tráº¡ng thÃ¡i validation vÃ  luá»“ng thanh toÃ¡n Ä‘Æ°á»£c láº¯p ghÃ©p thÃ nh thÆ° viá»‡n thá»±c dá»¥ng cho giao diá»‡n chuyá»ƒn Ä‘á»•i cao.',
  'p-09': 'Kho tham chiáº¿u gá»“m 60 poster typographic, nghiÃªn cá»©u mÃ u sáº¯c vÃ  thá»­ nghiá»‡m lÆ°á»›i kÃ¨m phÃ¢n tÃ­ch chi tiáº¿t.',
  'p-10': 'Khung trÃ¬nh duyá»‡t máº£nh vÃ  cá»­a sá»• ná»•i cho áº£nh sáº£n pháº©m sáº¡ch, vá»›i chrome cÃ³ thá»ƒ chá»‰nh sá»­a vÃ  xuáº¥t ná»n trong suá»‘t.'
};

const vnd = (value) => (value == null ? value : Math.round(Number(value) * 25000));

const cleanDescriptions = {
  'p-01': 'Bộ thư viện component chính xác dành cho đội ngũ sản phẩm coi trọng tiểu tiết. 180 mẫu responsive, token nhất quán và các biến thể được ghi chú đầy đủ.',
  'p-02': 'Mười hai bối cảnh thiết bị biên tập với bóng đổ sạch và màn hình có thể chỉnh sửa, phù hợp để giới thiệu sản phẩm số một cách tinh tế.',
  'p-03': 'Bộ 320 biểu tượng hình học trên lưới 24px. Hai độ dày nét, góc căn pixel và cân bằng quang học nhất quán.',
  'p-04': 'Cặp font display và text mang tính nhân văn với khoảng cách biên tập chặt chẽ, glyph đa ngôn ngữ và trọng lượng biến thiên.',
  'p-05': 'Hệ thống dashboard yên tĩnh với bảng dữ liệu dày, mẫu bộ lọc và bộ component sáng/tối hoàn chỉnh.',
  'p-06': 'Bố cục studio mềm mại cho thuyết trình thương hiệu: giấy, kính và vật dụng được sắp đặt cân bằng như trong phòng trưng bày.',
  'p-07': 'Bộ biểu tượng giao diện thiết yếu với đầu nét bo tròn và khoảng mở rộng, tối ưu cho kích thước nhỏ và điều hướng dày.',
  'p-08': 'Form, trạng thái validation và luồng thanh toán được lắp ghép thành thư viện thực dụng cho giao diện chuyển đổi cao.',
  'p-09': 'Kho tham chiếu gồm 60 poster typographic, nghiên cứu màu sắc và thử nghiệm lưới kèm phân tích chi tiết.',
  'p-10': 'Khung trình duyệt mảnh và cửa sổ nổi cho ảnh sản phẩm sạch, với chrome có thể chỉnh sửa và xuất nền trong suốt.'
};

products.forEach((product) => {
  product.price = vnd(product.price);
  product.compare_at_price = vnd(product.compare_at_price);
  if (cleanDescriptions[product.id]) product.description = cleanDescriptions[product.id];
});
customers.forEach((customer) => {
  customer.total_spent = vnd(customer.total_spent);
});
orders.forEach((order) => {
  order.total = vnd(order.total);
  order.items.forEach((item) => {
    item.price = vnd(item.price);
  });
});
transactions.forEach((transaction) => {
  transaction.amount = vnd(transaction.amount);
  transaction.method = transaction.method
    .replaceAll('â€¢â€¢â€¢â€¢', '••••');
});

const tables = { products, orders, customers, transactions, accounts, categories };
const prefixes = { products: 'p', orders: 'CW', customers: 'c', transactions: 'txn', accounts: 'u', categories: 'cat' };
const clone = (value) => JSON.parse(JSON.stringify(value));

function list(table) {
  return clone(tables[table] || []);
}

function find(table, id) {
  const record = (tables[table] || []).find((item) => item.id === id);
  return record ? clone(record) : null;
}

function create(table, payload) {
  const id = payload.id || `${prefixes[table] || 'id'}-${Date.now().toString(36)}`;
  const record = { ...payload, id, created_at: payload.created_at || new Date().toISOString() };
  tables[table].unshift(record);
  return clone(record);
}

function update(table, id, patch) {
  const index = (tables[table] || []).findIndex((item) => item.id === id);
  if (index < 0) return null;
  tables[table][index] = { ...tables[table][index], ...patch, updated_at: new Date().toISOString() };
  return clone(tables[table][index]);
}

function remove(table, id) {
  const index = (tables[table] || []).findIndex((item) => item.id === id);
  if (index < 0) return false;
  tables[table].splice(index, 1);
  return true;
}

function filterProducts(query = {}) {
  const search = String(query.search || '').toLowerCase();
  const category = query.category || '';
  const maxPrice = query.max_price ? Number(query.max_price) : Infinity;
  const featured = query.featured === 'true';

  let result = list('products').filter((product) => {
    if (search && !`${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search)) return false;
    if (category && category !== 'All' && product.category !== category) return false;
    if (product.price > maxPrice) return false;
    if (featured && !product.featured) return false;
    return true;
  });

  if (query.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
  else if (query.sort === 'price-desc') result.sort((a, b) => b.price - a.price);
  else if (query.sort === 'rating') result.sort((a, b) => b.rating - a.rating);
  else result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  if (query.limit) result = result.slice(0, Number(query.limit));
  return result;
}

module.exports = { products, customers, orders, transactions, accounts, categories, list, find, create, update, remove, filterProducts, img, gallery };
