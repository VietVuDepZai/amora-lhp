const crypto = require('crypto');
const express = require('express');
const { supabase, dbEnabled } = require('../lib/supabase');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
const BUCKET = process.env.PRODUCT_IMAGES_BUCKET || 'zenvora-products';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif'
};

function storageReady(res) {
  if (!dbEnabled() || !supabase) {
    res.status(503).json({ error: 'Tải ảnh hiện chưa sẵn sàng. Vui lòng thử lại sau.' });
    return false;
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    res.status(503).json({ error: 'Máy chủ chưa được cấu hình lưu trữ ảnh.' });
    return false;
  }
  return true;
}

async function ensureBucket() {
  const storage = supabase.storage;
  const { data, error } = await storage.getBucket(BUCKET);
  if (data && !error) return;

  const { error: createError } = await storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_IMAGE_BYTES,
    allowedMimeTypes: Object.keys(IMAGE_TYPES)
  });
  if (createError && !/already exists|duplicate/i.test(createError.message || '')) {
    throw new Error('Không thể khởi tạo vùng lưu ảnh. Kiểm tra quyền Storage hoặc chạy backend/supabase/storage_setup.sql.');
  }
}

function hasValidImageSignature(buffer, contentType) {
  if (contentType === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (contentType === 'image/png') return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (contentType === 'image/webp') return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (contentType === 'image/avif') return buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp' && /^(avif|avis)$/.test(buffer.toString('ascii', 8, 12));
  return false;
}

async function uploadImage(req, res, folder) {
  if (!storageReady(res)) return;
  const contentType = String(req.headers['x-image-content-type'] || '').toLowerCase();
  if (!IMAGE_TYPES[contentType]) return res.status(415).json({ error: 'Chỉ hỗ trợ ảnh JPEG, PNG, WebP hoặc AVIF.' });
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) return res.status(400).json({ error: 'Tệp ảnh trống hoặc không hợp lệ.' });
  if (req.body.length > MAX_IMAGE_BYTES) return res.status(413).json({ error: 'Ảnh vượt quá giới hạn 5 MB.' });
  if (!hasValidImageSignature(req.body, contentType)) return res.status(415).json({ error: 'Nội dung tệp không khớp với định dạng ảnh đã chọn.' });

  try {
    await ensureBucket();
    const objectPath = `${folder}/${crypto.randomUUID()}.${IMAGE_TYPES[contentType]}`;
    const { error } = await supabase.storage.from(BUCKET).upload(objectPath, req.body, {
      contentType,
      cacheControl: '3600',
      upsert: false
    });
    if (error) return res.status(502).json({ error: 'Không thể tải ảnh lên. Vui lòng thử lại.' });
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(objectPath);
    res.status(201).json({ path: objectPath, publicUrl: data.publicUrl });
  } catch (error) {
    res.status(502).json({ error: error.message || 'Không thể kết nối bộ lưu trữ ảnh.' });
  }
}

router.post('/product-image', requireAdmin, express.raw({ type: 'application/octet-stream', limit: MAX_IMAGE_BYTES }), async (req, res) => {
  await uploadImage(req, res, 'products');
});

router.post('/brand-logo', requireAdmin, express.raw({ type: 'application/octet-stream', limit: MAX_IMAGE_BYTES }), async (req, res) => {
  await uploadImage(req, res, 'brand');
});

router.delete('/product-image', requireAdmin, async (req, res) => {
  if (!storageReady(res)) return;
  const objectPath = String(req.body?.path || '');
  if (!/^products\/[0-9a-f-]+\.(jpg|png|webp|avif)$/i.test(objectPath)) {
    return res.status(400).json({ error: 'Đường dẫn ảnh không hợp lệ.' });
  }

  const imageUrl = supabase.storage.from(BUCKET).getPublicUrl(objectPath).data.publicUrl;
  const { data: products, error: referenceError } = await supabase
    .from('products')
    .select('id')
    .eq('image_url', imageUrl)
    .limit(1);
  if (referenceError) return res.status(500).json({ error: 'Không thể kiểm tra ảnh đang được sử dụng.' });
  if (products?.length) return res.status(409).json({ error: 'Ảnh vẫn đang được sản phẩm sử dụng.' });

  const { data: galleryReferences, error: galleryError } = await supabase
    .from('products')
    .select('id')
    .contains('gallery', [imageUrl])
    .limit(1);
  if (galleryError) return res.status(500).json({ error: 'Không thể kiểm tra ảnh đang được sử dụng.' });
  if (galleryReferences?.length) return res.status(409).json({ error: 'Ảnh vẫn đang được sản phẩm sử dụng.' });

  const { error } = await supabase.storage.from(BUCKET).remove([objectPath]);
  if (error) return res.status(502).json({ error: 'Không thể xóa ảnh khỏi bộ lưu trữ.' });
  res.status(204).end();
});

router.delete('/brand-logo', requireAdmin, async (req, res) => {
  if (!storageReady(res)) return;
  const objectPath = String(req.body?.path || '');
  if (!/^brand\/[0-9a-f-]+\.(jpg|png|webp|avif)$/i.test(objectPath)) {
    return res.status(400).json({ error: 'Đường dẫn logo không hợp lệ.' });
  }

  const logoUrl = supabase.storage.from(BUCKET).getPublicUrl(objectPath).data.publicUrl;
  const { data: settings, error: settingsError } = await supabase
    .from('store_settings')
    .select('id')
    .eq('logo_url', logoUrl)
    .limit(1);
  if (settingsError) return res.status(500).json({ error: 'Không thể kiểm tra logo đang được sử dụng.' });
  if (settings?.length) return res.status(409).json({ error: 'Logo đang được thương hiệu sử dụng.' });

  const { error } = await supabase.storage.from(BUCKET).remove([objectPath]);
  if (error) return res.status(502).json({ error: 'Không thể xóa logo khỏi bộ lưu trữ.' });
  res.status(204).end();
});

module.exports = router;
