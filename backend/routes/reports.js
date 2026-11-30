const express = require('express');
const ExcelJS = require('exceljs');
const { supabase, dbEnabled } = require('../lib/supabase');
const store = require('../lib/store');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const ORDER_STATUS = {
  pending: 'Chờ xử lý',
  paid: 'Đã thanh toán',
  fulfilled: 'Đã hoàn tất',
  refunded: 'Đã hoàn tiền'
};
const TRANSACTION_STATUS = {
  pending: 'Chờ xử lý',
  succeeded: 'Thành công',
  refunded: 'Đã hoàn tiền',
  failed: 'Thất bại'
};

const MONEY_FORMAT = '#,##0 "₫"';
const DATE_FORMAT = 'dd/mm/yyyy';
const DATETIME_FORMAT = 'dd/mm/yyyy hh:mm';

async function fetchRows(table) {
  if (!dbEnabled()) return store.list(table);
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw new Error(error.message || error.hint || 'Không thể đọc dữ liệu Supabase');
  return data || [];
}

function parseRange(req) {
  const from = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.from || '')) ? String(req.query.from) : '';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.to || '')) ? String(req.query.to) : '';
  return { from, to };
}

function matchesRange(row, range) {
  const day = String(row.created_at || '').slice(0, 10);
  if (!day) return true;
  if (range.from && day < range.from) return false;
  if (range.to && day > range.to) return false;
  return true;
}

function dayKey(value) {
  return String(value || '').slice(0, 10) || 'Không xác định';
}

function toDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date;
}

function groupByDay(rows) {
  return [...rows.reduce((map, row) => {
    const key = dayKey(row.created_at);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(row);
    return map;
  }, new Map())].sort(([a], [b]) => a.localeCompare(b));
}

function styleHeader(row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E1E1E' } };
    cell.alignment = { vertical: 'middle' };
  });
  row.height = 22;
}

function styleTotal(row) {
  row.font = { bold: true };
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCAFC00' } };
    cell.border = { top: { style: 'thin', color: { argb: 'FF1E1E1E' } } };
  });
}

function addMetaSheet(workbook, title, range, source) {
  const sheet = workbook.addWorksheet('Thông tin');
  sheet.columns = [
    { key: 'label', width: 24 },
    { key: 'value', width: 42 }
  ];
  sheet.addRow({ label: 'Báo cáo', value: title });
  sheet.addRow({ label: 'Nguồn dữ liệu', value: source === 'supabase' ? 'Supabase' : 'Dữ liệu demo (Supabase chưa sẵn sàng)' });
  sheet.addRow({ label: 'Từ ngày', value: range.from || 'Tất cả' });
  sheet.addRow({ label: 'Đến ngày', value: range.to || 'Tất cả' });
  sheet.addRow({ label: 'Xuất lúc', value: new Date() });
  sheet.getColumn('label').font = { bold: true };
  sheet.getCell('B5').numFmt = DATETIME_FORMAT;
  sheet.getColumn('value').alignment = { wrapText: true };
}

function addRevenueSheet(workbook, orders) {
  const sheet = workbook.addWorksheet('Doanh thu theo ngày');
  sheet.columns = [
    { header: 'Ngày', key: 'day', width: 16 },
    { header: 'Số đơn', key: 'orders', width: 12 },
    { header: 'Doanh thu (₫)', key: 'revenue', width: 22 },
    { header: 'Giá trị trung bình (₫)', key: 'average', width: 24 }
  ];

  const paidOrders = orders.filter((order) => ['paid', 'fulfilled'].includes(order.status));
  const rows = groupByDay(paidOrders).map(([day, dayOrders]) => {
    const revenue = dayOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    return { day, orders: dayOrders.length, revenue, average: revenue / dayOrders.length };
  });

  rows.forEach((row) => sheet.addRow(row));
  const total = sheet.addRow({
    day: 'Tổng cộng',
    orders: rows.reduce((sum, row) => sum + row.orders, 0),
    revenue: rows.reduce((sum, row) => sum + row.revenue, 0),
    average: rows.length ? rows.reduce((sum, row) => sum + row.revenue, 0) / rows.reduce((sum, row) => sum + row.orders, 0) : 0
  });

  sheet.getColumn('revenue').numFmt = MONEY_FORMAT;
  sheet.getColumn('average').numFmt = MONEY_FORMAT;
  styleHeader(sheet.getRow(1));
  styleTotal(total);
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function addTopProductsSheet(workbook, orderItems, paidOrderIds) {
  const sheet = workbook.addWorksheet('Sản phẩm bán chạy');
  sheet.columns = [
    { header: 'Sản phẩm', key: 'name', width: 34 },
    { header: 'Số lượng', key: 'quantity', width: 12 },
    { header: 'Doanh thu (₫)', key: 'revenue', width: 22 }
  ];

  const groups = new Map();
  orderItems
    .filter((item) => paidOrderIds.has(item.order_id))
    .forEach((item) => {
      const key = item.product_id || item.name;
      if (!groups.has(key)) groups.set(key, { name: item.name || key, quantity: 0, revenue: 0 });
      const group = groups.get(key);
      group.quantity += Number(item.quantity || 0);
      group.revenue += Number(item.price || 0) * Number(item.quantity || 0);
    });

  [...groups.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .forEach((row) => sheet.addRow(row));

  sheet.getColumn('revenue').numFmt = MONEY_FORMAT;
  styleHeader(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function addOrdersSheet(workbook, orders) {
  const sheet = workbook.addWorksheet('Đơn hàng');
  sheet.columns = [
    { header: 'Mã đơn', key: 'id', width: 20 },
    { header: 'Khách hàng', key: 'customer_name', width: 26 },
    { header: 'Email', key: 'customer_email', width: 32 },
    { header: 'Trạng thái', key: 'status', width: 18 },
    { header: 'Tổng tiền (₫)', key: 'total', width: 20 },
    { header: 'Ngày tạo', key: 'created_at', width: 20 }
  ];

  orders.forEach((order) => sheet.addRow({
    ...order,
    customer_email: order.customer_email || order.email || '',
    status: ORDER_STATUS[order.status] || order.status,
    created_at: toDate(order.created_at)
  }));
  sheet.getColumn('total').numFmt = MONEY_FORMAT;
  sheet.getColumn('created_at').numFmt = DATETIME_FORMAT;
  styleHeader(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function addProductsSheet(workbook, products) {
  const sheet = workbook.addWorksheet('Sản phẩm');
  sheet.columns = [
    { header: 'Sản phẩm', key: 'name', width: 32 },
    { header: 'Danh mục', key: 'category', width: 18 },
    { header: 'Giá (₫)', key: 'price', width: 18 },
    { header: 'Giá so sánh (₫)', key: 'compare_at_price', width: 20 },
    { header: 'Tồn kho', key: 'stock', width: 12 },
    { header: 'Đánh giá', key: 'rating', width: 12 },
    { header: 'Lượt đánh giá', key: 'reviews', width: 16 },
    { header: 'Nổi bật', key: 'featured', width: 12 }
  ];

  products.forEach((product) => sheet.addRow({
    ...product,
    compare_at_price: product.compare_at_price ?? '',
    featured: product.featured ? 'Có' : 'Không'
  }));
  sheet.getColumn('price').numFmt = MONEY_FORMAT;
  sheet.getColumn('compare_at_price').numFmt = MONEY_FORMAT;
  styleHeader(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function addFinanceSheet(workbook, transactions) {
  const sheet = workbook.addWorksheet('Giao dịch');
  sheet.columns = [
    { header: 'Mã giao dịch', key: 'id', width: 20 },
    { header: 'Mã đơn', key: 'order_id', width: 18 },
    { header: 'Khách hàng', key: 'customer_name', width: 26 },
    { header: 'Phương thức', key: 'method', width: 24 },
    { header: 'Trạng thái', key: 'status', width: 18 },
    { header: 'Số tiền (₫)', key: 'amount', width: 20 },
    { header: 'Ngày tạo', key: 'created_at', width: 20 }
  ];

  transactions.forEach((transaction) => sheet.addRow({
    ...transaction,
    status: TRANSACTION_STATUS[transaction.status] || transaction.status,
    created_at: toDate(transaction.created_at)
  }));
  sheet.getColumn('amount').numFmt = MONEY_FORMAT;
  sheet.getColumn('created_at').numFmt = DATETIME_FORMAT;
  styleHeader(sheet.getRow(1));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function addCashflowSheet(workbook, transactions) {
  const sheet = workbook.addWorksheet('Dòng tiền theo ngày');
  sheet.columns = [
    { header: 'Ngày', key: 'day', width: 16 },
    { header: 'Thu (₫)', key: 'income', width: 20 },
    { header: 'Chi / hoàn tiền (₫)', key: 'expense', width: 20 },
    { header: 'Chênh lệch (₫)', key: 'net', width: 20 }
  ];

  const rows = groupByDay(transactions).map(([day, dayTransactions]) => {
    const income = dayTransactions
      .filter((transaction) => transaction.status === 'succeeded')
      .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
    const expense = dayTransactions
      .filter((transaction) => transaction.status === 'refunded')
      .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
    return { day, income, expense, net: income - expense };
  });

  rows.forEach((row) => sheet.addRow(row));
  const total = sheet.addRow({
    day: 'Tổng cộng',
    income: rows.reduce((sum, row) => sum + row.income, 0),
    expense: rows.reduce((sum, row) => sum + row.expense, 0),
    net: rows.reduce((sum, row) => sum + row.net, 0)
  });

  ['income', 'expense', 'net'].forEach((key) => {
    sheet.getColumn(key).numFmt = MONEY_FORMAT;
  });
  styleHeader(sheet.getRow(1));
  styleTotal(total);
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

router.get('/export/:type', requireAdmin, async (req, res) => {
  const type = req.params.type;
  const supported = ['revenue', 'orders', 'products', 'finance'];
  if (!supported.includes(type)) return res.status(404).json({ error: 'Loại báo cáo không hợp lệ' });

  try {
    const range = parseRange(req);
    const source = dbEnabled() ? 'supabase' : 'demo';
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Craftwork';
    workbook.created = new Date();

    if (type === 'revenue') {
      const [orders, storedItems] = await Promise.all([fetchRows('orders'), fetchRows('order_items')]);
      const filteredOrders = orders.filter((order) => matchesRange(order, range));
      const paidOrderIds = new Set(
        filteredOrders.filter((order) => ['paid', 'fulfilled'].includes(order.status)).map((order) => order.id)
      );
      const orderItems = storedItems.length
        ? storedItems
        : filteredOrders.flatMap((order) => (order.items || []).map((item) => ({ ...item, order_id: order.id })));
      addMetaSheet(workbook, 'Báo cáo doanh thu', range, source);
      addRevenueSheet(workbook, filteredOrders);
      addTopProductsSheet(workbook, orderItems, paidOrderIds);
      addOrdersSheet(workbook, filteredOrders);
    } else if (type === 'orders') {
      const orders = (await fetchRows('orders')).filter((order) => matchesRange(order, range));
      addMetaSheet(workbook, 'Báo cáo đơn hàng', range, source);
      addOrdersSheet(workbook, orders);
    } else if (type === 'products') {
      const products = await fetchRows('products');
      addMetaSheet(workbook, 'Báo cáo sản phẩm', range, source);
      addProductsSheet(workbook, products);
    } else {
      const transactions = (await fetchRows('transactions')).filter((transaction) => matchesRange(transaction, range));
      addMetaSheet(workbook, 'Báo cáo tài chính', range, source);
      addFinanceSheet(workbook, transactions);
      addCashflowSheet(workbook, transactions);
    }

    const filename = `bao-cao-${type}-${new Date().toISOString().slice(0, 10)}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('X-Data-Source', source);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ error: error.message || 'Không thể xuất báo cáo' });
    } else {
      res.end();
    }
  }
});

module.exports = router;
