const crypto = require('crypto');
const express = require('express');
const { supabase, dbEnabled, normalizeVnd } = require('../lib/supabase');
const { orderUpdated } = require('../lib/realtime');
const {
  validCustomerName,
  validPhone,
  normalizeShippingAddress,
  normalizeOrderItems
} = require('../lib/order-validation');
const store = require('../lib/store');
const { requireAdmin, requireStaff } = require('../middleware/auth');

const router = express.Router();
const ORDER_STATUSES = new Set(['pending', 'paid', 'fulfilled', 'refunded']);
const DELIVERY_STATUSES = new Set(['scheduled', 'in_transit', 'arrived', 'delivered']);

function normalizeOrder(order) {
  const items = order.order_items || order.items || [];
  return {
    ...order,
    total: normalizeVnd(order.total),
    order_items: items.map((item) => ({ ...item, price: normalizeVnd(item.price) })),
    items: items.map((item) => ({ ...item, price: normalizeVnd(item.price) }))
  };
}

function migrationError(res, error) {
  if (error) console.error('Orders API database error:', error.message || error);
  return res.status(503).json({
    error: 'Chưa thể xử lý đơn hàng. Kiểm tra kết nối Supabase và chạy các migration trong backend/supabase/.'
  });
}

function rpcError(res, error) {
  const message = String(error?.message || '');
  if (message.includes('ORDER_ALREADY_CLAIMED_OR_UNAVAILABLE')) {
    return res.status(409).json({ error: 'Đơn hàng đã được người khác nhận hoặc không còn chờ nhận.' });
  }
  if (message.includes('ORDER_NOT_FOUND')) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  if (message.includes('ORDER_NOT_ASSIGNED_TO_ACTOR')) return res.status(403).json({ error: 'Đơn hàng đang được nhân viên khác phụ trách.' });
  if (message.includes('INVALID_DELIVERY_TRANSITION')) return res.status(409).json({ error: 'Trạng thái giao hàng không thể chuyển theo bước này.' });
  if (message.includes('INVALID_DELIVERY_ETA')) return res.status(400).json({ error: 'Thời gian giao dự kiến phải ở tương lai.' });
  if (message.includes('PRODUCT_NOT_FOUND')) return res.status(400).json({ error: 'Một sản phẩm trong giỏ không còn tồn tại.' });
  if (/INVALID_|DUPLICATE_ORDER_ITEMS/.test(message)) return res.status(400).json({ error: 'Thông tin đặt hàng không hợp lệ.' });
  return migrationError(res, error);
}

router.get('/', requireStaff, async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return res.json([...store.list('orders')].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) return migrationError(res, error);
  res.json((data || []).map(normalizeOrder));
});

router.post('/manual', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const id = typeof body.id === 'string' ? body.id.trim() : `CW-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
  const name = validCustomerName(body.customer_name);
  const total = Number(body.total);
  const status = String(body.status || 'pending');
  if (!name || !Number.isFinite(total) || total < 0 || !ORDER_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Thông tin đơn hàng không hợp lệ.' });
  }

  const payload = {
    id,
    customer_name: name,
    customer_email: String(body.customer_email || '').trim(),
    customer_phone: String(body.customer_phone || '').trim(),
    shipping_address: String(body.shipping_address || '').trim(),
    order_note: String(body.order_note || '').trim(),
    total,
    status
  };
  if (payload.customer_phone && !validPhone(payload.customer_phone)) {
    return res.status(400).json({ error: 'Số điện thoại cần từ 9 đến 15 chữ số.' });
  }
  if (payload.shipping_address.length > 500 || payload.order_note.length > 1000) {
    return res.status(400).json({ error: 'Địa chỉ hoặc ghi chú vượt quá giới hạn cho phép.' });
  }

  if (!dbEnabled() || !supabase) {
    return res.status(201).json(store.create('orders', payload));
  }

  const { data, error } = await supabase.rpc('create_manual_store_order', {
    p_order_id: payload.id,
    p_customer_name: payload.customer_name,
    p_customer_email: payload.customer_email,
    p_phone: payload.customer_phone,
    p_address: payload.shipping_address,
    p_note: payload.order_note,
    p_total: payload.total,
    p_status: payload.status
  });
  if (error || !data) return rpcError(res, error || new Error('Không thể tạo đơn hàng.'));
  await orderUpdated(data.id, data.tracking_token_hash);
  res.status(201).json(normalizeOrder(data));
});

router.post('/', async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return res.status(503).json({ error: 'Không thể lưu đơn hàng khi Supabase chưa sẵn sàng.' });
  }

  const body = req.body || {};
  const customer = body.customer || {};
  const customerName = validCustomerName(customer.name);
  if (!customerName) return res.status(400).json({ error: 'Họ tên chỉ được chứa chữ cái và khoảng trắng.' });

  const phone = typeof customer.phone === 'string' ? customer.phone.trim() : '';
  if (!validPhone(phone)) return res.status(400).json({ error: 'Số điện thoại cần từ 9 đến 15 chữ số.' });

  const email = typeof customer.email === 'string' ? customer.email.trim() : '';
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return res.status(400).json({ error: 'Địa chỉ email không hợp lệ.' });
  }

  const address = normalizeShippingAddress(customer);
  if (!address) return res.status(400).json({ error: 'Địa chỉ giao hàng cần có ít nhất 5 ký tự và không vượt quá 400 ký tự.' });
  const placeId = typeof customer.place_id === 'string' ? customer.place_id.trim().slice(0, 255) : '';

  const note = typeof customer.note === 'string' ? customer.note.trim() : '';
  if (note.length > 1000) return res.status(400).json({ error: 'Ghi chú không được vượt quá 1000 ký tự.' });

  const normalizedItems = normalizeOrderItems(body.items);
  if (!normalizedItems) return res.status(400).json({ error: 'Giỏ hàng hoặc số lượng sản phẩm không hợp lệ.' });

  const trackingToken = crypto.randomBytes(32).toString('hex');
  const trackingTokenHash = crypto.createHash('sha256').update(trackingToken).digest('hex');
  const { data: order, error } = await supabase.rpc('create_store_order', {
    p_customer_name: customerName,
    p_customer_email: email,
    p_phone: phone,
    p_address: address,
    p_place_id: placeId,
    p_note: note,
    p_items: normalizedItems,
    p_tracking_token_hash: trackingTokenHash
  });
  if (error || !order) return rpcError(res, error || new Error('Không thể tạo đơn hàng.'));

  const { data: itemsData, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .order('name');
  if (itemsError) return migrationError(res, itemsError);

  await orderUpdated(order.id, trackingTokenHash);
  res.status(201).json({
    ...normalizeOrder({ ...order, order_items: itemsData || [] }),
    tracking_token: trackingToken
  });
});

router.get('/track/:token', async (req, res) => {
  const token = String(req.params.token || '');
  if (!/^[0-9a-f]{64}$/.test(token)) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  if (!dbEnabled() || !supabase) {
    return res.status(503).json({ error: 'Theo dõi đơn hàng cần kết nối Supabase.' });
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const { data, error } = await supabase
    .from('orders')
    .select('id, customer_name, customer_email, customer_phone, shipping_address, order_note, total, created_at, delivery_status, assigned_name, estimated_delivery_at, delivery_updated_at, order_items(*), delivery_events(*)')
    .eq('tracking_token_hash', tokenHash)
    .maybeSingle();
  if (error) return migrationError(res, error);
  if (!data) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });

  const result = normalizeOrder(data);
  result.delivery_events = (data.delivery_events || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  res.json(result);
});

router.get('/:id', requireStaff, async (req, res) => {
  if (!dbEnabled() || !supabase) {
    const order = store.find('orders', req.params.id);
    return order ? res.json(order) : res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*), delivery_events(*)')
    .eq('id', req.params.id)
    .maybeSingle();
  if (error) return migrationError(res, error);
  if (!data) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  const result = normalizeOrder(data);
  result.delivery_events = (data.delivery_events || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  res.json(result);
});

router.post('/:id/claim', requireStaff, async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return res.status(503).json({ error: 'Nhận đơn cần kết nối Supabase để đảm bảo không có nhân viên khác nhận cùng lúc.' });
  }

  const { data, error } = await supabase.rpc('claim_store_order', {
    p_order_id: req.params.id,
    p_actor_id: req.user.id,
    p_actor_name: req.user.name
  });
  if (error || !data) return rpcError(res, error || new Error('Không thể nhận đơn.'));

  await orderUpdated(data.id, data.tracking_token_hash);
  res.json(normalizeOrder(data));
});

router.patch('/:id/delivery', requireStaff, async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return res.status(503).json({ error: 'Cập nhật giao hàng cần kết nối Supabase.' });
  }

  const status = String(req.body?.status || '');
  if (!DELIVERY_STATUSES.has(status)) return res.status(400).json({ error: 'Trạng thái giao hàng không hợp lệ.' });

  let estimatedDeliveryAt = null;
  if (status === 'scheduled') {
    const parsed = new Date(req.body?.estimated_delivery_at);
    if (!Number.isFinite(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      return res.status(400).json({ error: 'Vui lòng chọn thời gian giao dự kiến ở tương lai.' });
    }
    estimatedDeliveryAt = parsed.toISOString();
  }

  const { data, error } = await supabase.rpc('update_store_delivery', {
    p_order_id: req.params.id,
    p_new_status: status,
    p_estimated_delivery_at: estimatedDeliveryAt,
    p_actor_id: req.user.id,
    p_actor_name: req.user.name,
    p_is_admin: req.user.role === 'admin'
  });
  if (error || !data) return rpcError(res, error || new Error('Không thể cập nhật giao hàng.'));

  await orderUpdated(data.id, data.tracking_token_hash);
  res.json(normalizeOrder(data));
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const patch = {};
  if (Object.hasOwn(body, 'customer_name')) patch.customer_name = String(body.customer_name || '').trim();
  if (Object.hasOwn(body, 'customer_email')) patch.customer_email = String(body.customer_email || '').trim();
  if (Object.hasOwn(body, 'customer_phone')) {
    const phone = String(body.customer_phone || '').trim();
    if (phone && !validPhone(phone)) return res.status(400).json({ error: 'Số điện thoại cần từ 9 đến 15 chữ số.' });
    patch.customer_phone = phone;
  }
  if (Object.hasOwn(body, 'shipping_address')) patch.shipping_address = String(body.shipping_address || '').trim();
  if (Object.hasOwn(body, 'order_note')) patch.order_note = String(body.order_note || '').trim();
  if (Object.hasOwn(body, 'total')) {
    const total = Number(body.total);
    if (!Number.isFinite(total) || total < 0) return res.status(400).json({ error: 'Tổng tiền không hợp lệ.' });
    patch.total = total;
  }
  if (Object.hasOwn(body, 'status')) {
    if (!ORDER_STATUSES.has(body.status)) return res.status(400).json({ error: 'Trạng thái đơn hàng không hợp lệ.' });
    patch.status = body.status;
  }
  if (!Object.keys(patch).length) return res.status(400).json({ error: 'Không có trường đơn hàng hợp lệ để cập nhật.' });

  if (!dbEnabled() || !supabase) {
    const order = store.update('orders', req.params.id, patch);
    return order ? res.json(order) : res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }

  const { data, error } = await supabase
    .from('orders')
    .update(patch)
    .eq('id', req.params.id)
    .select('*, order_items(*)')
    .maybeSingle();
  if (error) return migrationError(res, error);
  if (!data) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  await orderUpdated(data.id, data.tracking_token_hash);
  res.json(normalizeOrder(data));
});

router.delete('/:id', requireAdmin, async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return store.remove('orders', req.params.id)
      ? res.status(204).end()
      : res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }

  const { error } = await supabase.from('orders').delete().eq('id', req.params.id);
  if (error) return migrationError(res, error);
  res.status(204).end();
});

module.exports = router;
