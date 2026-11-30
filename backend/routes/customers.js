const express = require('express');
const { supabase, dbEnabled } = require('../lib/supabase');
const store = require('../lib/store');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

router.get('/', async (req, res) => {
  if (!dbEnabled()) return res.json(store.list('customers'));
  const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

router.get('/:id', async (req, res) => {
  if (!dbEnabled()) {
    const customer = store.find('customers', req.params.id);
    return customer ? res.json(customer) : res.status(404).json({ error: 'Customer not found' });
  }
  const { data, error } = await supabase.from('customers').select('*').eq('id', req.params.id).maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Customer not found' });
  res.json(data);
});

router.post('/', async (req, res) => {
  if (!dbEnabled()) return res.status(201).json(store.create('customers', req.body || {}));
  const { data, error } = await supabase.from('customers').insert(req.body || {}).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/:id', async (req, res) => {
  if (!dbEnabled()) {
    const customer = store.update('customers', req.params.id, req.body || {});
    return customer ? res.json(customer) : res.status(404).json({ error: 'Customer not found' });
  }
  const { data, error } = await supabase.from('customers').update(req.body || {}).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

router.delete('/:id', async (req, res) => {
  if (!dbEnabled()) {
    return store.remove('customers', req.params.id)
      ? res.status(204).end()
      : res.status(404).json({ error: 'Customer not found' });
  }
  const { error } = await supabase.from('customers').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.status(204).end();
});

module.exports = router;
