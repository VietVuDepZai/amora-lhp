const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validCustomerName,
  validPhone,
  normalizeShippingAddress,
  normalizeOrderItems
} = require('../lib/order-validation');

test('customer names accept Vietnamese letters but reject digits and symbols', () => {
  assert.equal(validCustomerName('  Nguyễn Thị Ánh  '), 'Nguyễn Thị Ánh');
  assert.equal(validCustomerName('Nguyễn Ánh 2'), '');
  assert.equal(validCustomerName('<script>'), '');
});

test('phone numbers must contain only 9 to 15 digits', () => {
  assert.equal(validPhone('0912345678'), true);
  assert.equal(validPhone('+84912345678'), false);
  assert.equal(validPhone('0912 345 678'), false);
  assert.equal(validPhone('12345678'), false);
});

test('shipping address accepts GPS pins or detailed manual addresses without a maps API', () => {
  assert.equal(
    normalizeShippingAddress({ latitude: '10.762622', longitude: '106.660172' }),
    'Vị trí giao hàng: 10.762622, 106.660172'
  );
  assert.equal(
    normalizeShippingAddress({ address: '12 Nguyễn Huệ, tầng 3' }),
    '12 Nguyễn Huệ, tầng 3'
  );
  assert.equal(normalizeShippingAddress({ latitude: '91', longitude: '106.6' }), null);
  assert.equal(normalizeShippingAddress({ address: '123' }), null);
});

test('order items are normalized and reject duplicates or invalid quantities', () => {
  assert.deepEqual(normalizeOrderItems([{ id: ' p-01 ', quantity: '2' }]), [
    { product_id: 'p-01', quantity: 2 }
  ]);
  assert.equal(normalizeOrderItems([{ id: 'p-01', quantity: 0 }]), null);
  assert.equal(normalizeOrderItems([
    { id: 'p-01', quantity: 1 },
    { product_id: 'p-01', quantity: 2 }
  ]), null);
});
