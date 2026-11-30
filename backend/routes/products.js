const express = require('express');
const { supabase, dbEnabled, normalizeVnd } = require('../lib/supabase');
const store = require('../lib/store');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  if (!dbEnabled()) return res.json(store.filterProducts(req.query));

  let query = supabase.from('products').select('*');
  if (req.query.search) query = query.ilike('name', `%${req.query.search}%`);
  if (req.query.category && req.query.category !== 'All') query = query.eq('category', req.query.category);
  if (req.query.max_price) query = query.lte('price', Number(req.query.max_price));
  if (req.query.featured === 'true') query = query.eq('featured', true);

  if (req.query.sort === 'price-asc') query = query.order('price', { ascending: true });
  else if (req.query.sort === 'price-desc') query = query.order('price', { ascending: false });
  else if (req.query.sort === 'rating') query = query.order('rating', { ascending: false });
  else query = query.order('created_at', { ascending: false });

  if (req.query.limit) query = query.limit(Number(req.query.limit));

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map((product) => ({
    ...product,
    price: normalizeVnd(product.price),
    compare_at_price: product.compare_at_price == null ? null : normalizeVnd(product.compare_at_price)
  })));
});

router.get('/:id', async (req, res) => {
  if (!dbEnabled()) {
    const product = store.find('products', req.params.id);
    return product ? res.json(product) : res.status(404).json({ error: 'Product not found' });
  }

  const { data, error } = await supabase.from('products').select('*').eq('id', req.params.id).maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Product not found' });
  res.json(data);
});

router.post('/', requireAdmin, async (req, res) => {
  const payload = req.body || {};
  if (!dbEnabled()) return res.status(201).json(store.create('products', payload));

  const { data, error } = await supabase.from('products').insert(payload).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/:id', requireAdmin, async (req, res) => {
  if (!dbEnabled()) {
    const product = store.update('products', req.params.id, req.body || {});
    return product ? res.json(product) : res.status(404).json({ error: 'Product not found' });
  }

  const { data, error } = await supabase.from('products').update(req.body || {}).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  if (!dbEnabled()) {
    return store.remove('products', req.params.id)
      ? res.status(204).end()
      : res.status(404).json({ error: 'Product not found' });
  }

  const { error } = await supabase.from('products').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.status(204).end();
});

module.exports = router;
