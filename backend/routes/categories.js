const express = require('express');
const { supabase, dbEnabled } = require('../lib/supabase');
const store = require('../lib/store');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

function categoryId(name) {
  const slug = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `cat-${slug || Date.now().toString(36)}`;
}

router.get('/', async (req, res) => {
  if (!dbEnabled()) return res.json(store.list('categories').sort((a, b) => a.name.localeCompare(b.name)));
  const { data, error } = await supabase.from('categories').select('id, name, created_at').order('name');
  if (error) return res.status(500).json({ error: 'Không thể tải danh mục.' });
  res.json(data || []);
});

router.post('/', requireAdmin, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name || name.length > 80) return res.status(400).json({ error: 'Tên danh mục cần từ 1 đến 80 ký tự.' });

  if (!dbEnabled()) {
    const duplicate = store.list('categories').some((category) => category.name.toLowerCase() === name.toLowerCase());
    if (duplicate) return res.status(409).json({ error: 'Danh mục này đã tồn tại.' });
    return res.status(201).json(store.create('categories', { id: categoryId(name), name }));
  }

  const { data, error } = await supabase.from('categories').insert({ id: categoryId(name), name }).select().single();
  if (error) return res.status(error.code === '23505' ? 409 : 400).json({ error: error.code === '23505' ? 'Danh mục này đã tồn tại.' : 'Không thể tạo danh mục.' });
  res.status(201).json(data);
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name || name.length > 80) return res.status(400).json({ error: 'Tên danh mục cần từ 1 đến 80 ký tự.' });

  if (!dbEnabled()) {
    const current = store.find('categories', req.params.id);
    if (!current) return res.status(404).json({ error: 'Không tìm thấy danh mục.' });
    const duplicate = store.list('categories').some((category) => category.id !== current.id && category.name.toLowerCase() === name.toLowerCase());
    if (duplicate) return res.status(409).json({ error: 'Danh mục này đã tồn tại.' });
    store.products.forEach((product) => {
      if (product.category === current.name) product.category = name;
    });
    return res.json(store.update('categories', current.id, { name }));
  }

  const { data, error } = await supabase.from('categories').update({ name }).eq('id', req.params.id).select().maybeSingle();
  if (error) return res.status(error.code === '23505' ? 409 : 400).json({ error: error.code === '23505' ? 'Danh mục này đã tồn tại.' : 'Không thể cập nhật danh mục.' });
  if (!data) return res.status(404).json({ error: 'Không tìm thấy danh mục.' });
  res.json(data);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  if (!dbEnabled()) {
    const category = store.find('categories', req.params.id);
    if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục.' });
    if (store.products.some((product) => product.category === category.name)) {
      return res.status(409).json({ error: 'Không thể xóa danh mục đang được sản phẩm sử dụng.' });
    }
    store.remove('categories', req.params.id);
    return res.status(204).end();
  }

  const { data: category, error: categoryError } = await supabase.from('categories').select('id, name').eq('id', req.params.id).maybeSingle();
  if (categoryError) return res.status(500).json({ error: 'Không thể kiểm tra danh mục.' });
  if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục.' });
  const { count, error: productsError } = await supabase.from('products').select('id', { count: 'exact', head: true }).eq('category', category.name);
  if (productsError) return res.status(500).json({ error: 'Không thể kiểm tra sản phẩm đang dùng danh mục.' });
  if (count > 0) return res.status(409).json({ error: 'Không thể xóa danh mục đang được sản phẩm sử dụng.' });

  const { error } = await supabase.from('categories').delete().eq('id', req.params.id);
  if (error) return res.status(error.code === '23503' ? 409 : 400).json({ error: 'Không thể xóa danh mục.' });
  res.status(204).end();
});

module.exports = router;
