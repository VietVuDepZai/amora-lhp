const express = require('express');
const cors = require('cors');
const path = require('path');
const { probe, getStatus } = require('./backend/lib/supabase');

const app = express();
const root = __dirname;

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  if (/^\/(?:node_modules|backend|\.env|package(?:-lock)?\.json)/.test(req.path)) {
    return res.status(404).end();
  }
  next();
});

app.get('/api/health', (req, res) => {
  const supabase = getStatus();
  res.json({
    ok: true,
    service: 'craftwork-api',
    source: supabase.available ? 'supabase' : 'demo',
    supabase
  });
});

app.get('/vendor/chart.umd.js', (req, res) => {
  res.sendFile(path.join(root, 'node_modules', 'chart.js', 'dist', 'chart.umd.js'));
});

app.get('/vendor/supabase-realtime.mjs', (req, res) => {
  res.redirect(302, 'https://esm.sh/@supabase/supabase-js@2.119.0');
});

app.use('/api/config', require('./backend/routes/config'));
app.use('/api/settings', require('./backend/routes/settings'));
app.use('/api/products', require('./backend/routes/products'));
app.use('/api/categories', require('./backend/routes/categories'));
app.use('/api/uploads', require('./backend/routes/uploads'));
app.use('/api/orders', require('./backend/routes/orders'));
app.use('/api/customers', require('./backend/routes/customers'));
app.use('/api/transactions', require('./backend/routes/transactions'));
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/reports', require('./backend/routes/reports'));

app.get('/admin', (req, res) => res.sendFile(path.join(root, 'admin.html')));

app.use(express.static(root, { dotfiles: 'deny', index: 'index.html' }));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Không tìm thấy endpoint' });
  }
  if (path.extname(req.path)) {
    return res.status(404).end();
  }
  res.sendFile(path.join(root, 'index.html'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Lỗi máy chủ' });
});

const port = process.env.PORT || 3000;

probe().then(() => {
  const supabase = getStatus();
  app.listen(port, () => {
    console.log(`Craftwork đang chạy tại http://localhost:${port}`);
    console.log(`Supabase: ${supabase.available ? 'đã kết nối' : 'demo fallback'}${supabase.error ? ` (${supabase.error})` : ''}`);
  });
});
