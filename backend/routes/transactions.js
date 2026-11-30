const express = require('express');
const { supabase, dbEnabled, normalizeVnd } = require('../lib/supabase');
const store = require('../lib/store');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

router.get('/', async (req, res) => {
  if (!dbEnabled()) return res.json(store.list('transactions'));
  const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map((transaction) => ({
    ...transaction,
    amount: normalizeVnd(transaction.amount)
  })));
});

router.get('/:id', async (req, res) => {
  if (!dbEnabled()) {
    const transaction = store.find('transactions', req.params.id);
    return transaction ? res.json(transaction) : res.status(404).json({ error: 'Transaction not found' });
  }
  const { data, error } = await supabase.from('transactions').select('*').eq('id', req.params.id).maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Transaction not found' });
  res.json(data);
});

router.post('/', async (req, res) => {
  if (!dbEnabled()) return res.status(201).json(store.create('transactions', req.body || {}));
  const { data, error } = await supabase.from('transactions').insert(req.body || {}).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/:id', async (req, res) => {
  if (!dbEnabled()) {
    const transaction = store.update('transactions', req.params.id, req.body || {});
    return transaction ? res.json(transaction) : res.status(404).json({ error: 'Transaction not found' });
  }
  const { data, error } = await supabase.from('transactions').update(req.body || {}).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

router.delete('/:id', async (req, res) => {
  if (!dbEnabled()) {
    return store.remove('transactions', req.params.id)
      ? res.status(204).end()
      : res.status(404).json({ error: 'Transaction not found' });
  }
  const { error } = await supabase.from('transactions').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.status(204).end();
});

module.exports = router;
