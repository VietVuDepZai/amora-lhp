const express = require('express');
const { supabase, dbEnabled } = require('../lib/supabase');
const { broadcast } = require('../lib/realtime');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const DEFAULT_SETTINGS = {
  id: 'storefront',
  brand_name: 'Zenvora',
  primary_color: '#17794f',
  logo_url: '',
  facebook_url: '',
  instagram_url: ''
};

function validateSocialUrl(value, network) {
  const rawUrl = typeof value === 'string' ? value.trim() : '';
  if (!rawUrl) return '';
  let url;
  try {
    url = new URL(rawUrl);
  } catch (error) {
    return null;
  }
  const domains = network === 'facebook'
    ? ['facebook.com', 'fb.com', 'fb.me']
    : ['instagram.com'];
  const validHost = domains.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));
  if (url.protocol !== 'https:' || !validHost || url.username || url.password || rawUrl.length > 2048) return null;
  return url.href;
}

router.get('/', async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return res.status(503).json({ error: 'Cài đặt thương hiệu cần kết nối Supabase.' });
  }

  const { data, error } = await supabase
    .from('store_settings')
    .select('brand_name, primary_color, logo_url, facebook_url, instagram_url')
    .eq('id', 'storefront')
    .maybeSingle();
  if (error) return res.status(500).json({ error: 'Không thể tải cài đặt thương hiệu. Hãy chạy migration backend/supabase/20261125_social_settings_checkout_email.sql.' });
  res.json(data || DEFAULT_SETTINGS);
});

router.patch('/', requireAdmin, async (req, res) => {
  if (!dbEnabled() || !supabase) {
    return res.status(503).json({ error: 'Cài đặt thương hiệu cần kết nối Supabase.' });
  }

  const body = req.body || {};
  const patch = {};
  if (Object.hasOwn(body, 'brand_name')) {
    const name = typeof body.brand_name === 'string' ? body.brand_name.trim() : '';
    if (!name || name.length > 60 || /[\u0000-\u001f\u007f]/.test(name)) {
      return res.status(400).json({ error: 'Tên thương hiệu cần từ 1 đến 60 ký tự.' });
    }
    patch.brand_name = name;
  }
  if (Object.hasOwn(body, 'primary_color')) {
    const color = typeof body.primary_color === 'string' ? body.primary_color : '';
    if (!/^#[0-9a-f]{6}$/i.test(color)) {
      return res.status(400).json({ error: 'Màu thương hiệu phải có định dạng hex #RRGGBB.' });
    }
    patch.primary_color = color.toLowerCase();
  }
  if (Object.hasOwn(body, 'logo_url')) {
    const logoUrl = typeof body.logo_url === 'string' ? body.logo_url.trim() : '';
    if (logoUrl.length > 2048 || (logoUrl && !/^https:\/\//i.test(logoUrl))) {
      return res.status(400).json({ error: 'Đường dẫn logo không hợp lệ.' });
    }
    patch.logo_url = logoUrl;
  }
  for (const network of ['facebook', 'instagram']) {
    const key = `${network}_url`;
    if (!Object.hasOwn(body, key)) continue;
    const socialUrl = validateSocialUrl(body[key], network);
    if (socialUrl === null) {
      return res.status(400).json({ error: `Đường dẫn ${network} cần là URL HTTPS hợp lệ của ${network}.` });
    }
    patch[key] = socialUrl;
  }
  if (!Object.keys(patch).length) {
    return res.status(400).json({ error: 'Không có cài đặt nào để cập nhật.' });
  }

  const { data, error } = await supabase
    .from('store_settings')
    .upsert({ id: 'storefront', ...patch, updated_by: req.user.id, updated_at: new Date().toISOString() }, { onConflict: 'id' })
    .select('brand_name, primary_color, logo_url, facebook_url, instagram_url')
    .single();
  if (error) return res.status(500).json({ error: 'Không thể lưu cài đặt thương hiệu. Hãy chạy migration backend/supabase/20261125_social_settings_checkout_email.sql.' });

  await broadcast([{
    topic: 'store:brand',
    event: 'brand.updated',
    payload: {}
  }]);
  res.json(data);
});

module.exports = router;
