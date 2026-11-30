function validCustomerName(value) {
  const name = typeof value === 'string' ? value.trim().normalize('NFC') : '';
  return name.length >= 2 && name.length <= 120 && /^[\p{L}\p{M}][\p{L}\p{M}\s.'’\-]*$/u.test(name)
    ? name
    : '';
}

function validPhone(value) {
  return typeof value === 'string' && /^[0-9]{9,15}$/.test(value);
}

function normalizeShippingAddress(customer) {
  const details = typeof customer?.address === 'string' ? customer.address.trim() : '';
  const latitudeValue = typeof customer?.latitude === 'string' ? customer.latitude.trim() : '';
  const longitudeValue = typeof customer?.longitude === 'string' ? customer.longitude.trim() : '';
  const hasCoordinates = latitudeValue !== '' || longitudeValue !== '';
  const latitude = Number(latitudeValue);
  const longitude = Number(longitudeValue);
  if (details.length > 400
    || (hasCoordinates && (!latitudeValue || !longitudeValue
      || !Number.isFinite(latitude) || latitude < -90 || latitude > 90
      || !Number.isFinite(longitude) || longitude < -180 || longitude > 180))
    || (!hasCoordinates && details.length < 5)) return null;

  const address = [
    details,
    hasCoordinates ? `Vị trí giao hàng: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : ''
  ].filter(Boolean).join('\n');
  return address.length <= 500 ? address : null;
}

function normalizeOrderItems(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) return null;
  const normalized = [];
  for (const item of items) {
    const productId = typeof item?.product_id === 'string'
      ? item.product_id.trim()
      : typeof item?.id === 'string' ? item.id.trim() : '';
    const quantity = Number(item?.quantity);
    if (!productId || productId.length > 120 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
    normalized.push({ product_id: productId, quantity });
  }
  if (new Set(normalized.map((item) => item.product_id)).size !== normalized.length) return null;
  return normalized;
}

module.exports = { validCustomerName, validPhone, normalizeShippingAddress, normalizeOrderItems };
