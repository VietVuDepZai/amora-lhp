const express = require('express');
const { supabase, createAuthClient, dbEnabled, getStatus } = require('../lib/supabase');
const store = require('../lib/store');
const { createSession, deleteSession } = require('../lib/session');
const { requireAuth, requireAdmin, bearer } = require('../middleware/auth');

const router = express.Router();

const demoPasswords = {
  'admin@demo.com': 'admin123'
};

function demoLogin(email, password) {
  const account = store.list('accounts').find((item) => item.email.toLowerCase() === String(email).toLowerCase());
  const expected = demoPasswords[account?.email] || 'demo123';
  if (!account || password !== expected) return null;
  return { account, token: createSession(account) };
}

function publicUser(user, profile) {
  return {
    id: user.id,
    email: user.email,
    role: profile?.role || 'customer',
    name: profile?.full_name || user.user_metadata?.full_name || user.email
  };
}

async function readAccounts() {
  if (!dbEnabled()) return store.list('accounts');

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY. Cấu hình khóa service role ở máy chủ để quản lý tài khoản.');
  }

  const { data, error } = await supabase
    .from('admin_accounts_vw')
    .select('id, email, name, role, status, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(
      error.code === 'PGRST205'
        ? 'Chưa cài view quản lý tài khoản. Chạy backend/supabase/admin_accounts_view.sql trong Supabase SQL Editor.'
        : error.code === '42501'
          ? 'Service role chưa có quyền đọc admin_accounts_vw. Chạy lại backend/supabase/admin_accounts_view.sql và xác nhận máy chủ dùng SUPABASE_SERVICE_ROLE_KEY.'
        : error.message || 'Không thể tải tài khoản'
    );
  }

  return data || [];
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Vui lòng nhập email và mật khẩu' });

  if (dbEnabled()) {
    const authClient = createAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      const isDevelopmentDemoLogin =
        process.env.NODE_ENV !== 'production' &&
        String(email).toLowerCase() === 'admin@demo.com' &&
        password === demoPasswords['admin@demo.com'];
      const login = isDevelopmentDemoLogin ? demoLogin(email, password) : null;

      if (login) {
        return res.json({
          token: login.token,
          source: 'demo',
          supabase: getStatus(),
          user: {
            id: login.account.id,
            email: login.account.email,
            role: login.account.role,
            name: login.account.name
          }
        });
      }

      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', data.session.user.id)
      .maybeSingle();

    return res.json({
      token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
      source: 'supabase',
      user: publicUser(data.session.user, profile)
    });
  }

  const login = demoLogin(email, password);
  if (!login) return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });

  res.json({
    token: login.token,
    source: 'demo',
    supabase: getStatus(),
    user: {
      id: login.account.id,
      email: login.account.email,
      role: login.account.role,
      name: login.account.name
    }
  });
});

router.post('/refresh', async (req, res) => {
  const { refresh_token: refreshToken } = req.body || {};
  if (!refreshToken || !dbEnabled()) {
    return res.status(401).json({ error: 'Phiên đăng nhập không thể làm mới' });
  }

  const authClient = createAuthClient();
  const { data, error } = await authClient.auth.refreshSession({ refresh_token: refreshToken });
  if (error || !data.session) return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn' });

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', data.session.user.id)
    .maybeSingle();

  res.json({
    token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at,
    source: 'supabase',
    user: publicUser(data.session.user, profile)
  });
});

router.post('/logout', requireAuth, async (req, res) => {
  const token = bearer(req);
  if (token.startsWith('demo_')) deleteSession(token);
  else if (dbEnabled()) {
    try {
      await supabase.auth.admin.signOut(token);
    } catch (error) {}
  }
  res.status(204).end();
});

router.get('/me', requireAuth, (req, res) => res.json(req.user));

router.post('/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({ error: 'Vui lòng nhập mật khẩu hiện tại' });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 8 ký tự' });
  }

  if (bearer(req).startsWith('demo_')) {
    const email = String(req.user.email || '').toLowerCase();
    const account = store.list('accounts').find((item) => item.email.toLowerCase() === email);
    if (!account) return res.status(404).json({ error: 'Không tìm thấy tài khoản' });
    const current = demoPasswords[email] || 'demo123';
    if (currentPassword !== current) return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
    demoPasswords[email] = newPassword;
    return res.json({ ok: true });
  }

  if (!dbEnabled() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ error: 'Tính năng đổi mật khẩu hiện chưa khả dụng' });
  }

  let verification;
  try {
    const authClient = createAuthClient();
    verification = await authClient.auth.signInWithPassword({
      email: req.user.email,
      password: currentPassword
    });
  } catch (error) {
    return res.status(502).json({ error: 'Không thể xác minh mật khẩu hiện tại' });
  }
  if (verification.error || verification.data.user?.id !== req.user.id) {
    return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
  }

  let result;
  try {
    result = await supabase.auth.admin.updateUserById(req.user.id, { password: newPassword });
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Không thể đổi mật khẩu' });
  }
  if (result.error) return res.status(400).json({ error: result.error.message });
  res.json({ ok: true });
});

router.get('/accounts', requireAdmin, async (req, res) => {
  try {
    res.json(await readAccounts());
  } catch (error) {
    res.status(500).json({ error: error.message || 'Không thể tải tài khoản' });
  }
});

router.post('/accounts', requireAdmin, async (req, res) => {
  const { email, name, role = 'customer', password = 'demo123' } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email là bắt buộc' });
  if (!['customer', 'staff', 'admin'].includes(role)) return res.status(400).json({ error: 'Vai trò tài khoản không hợp lệ' });

  if (!dbEnabled()) {
    return res.status(201).json(store.create('accounts', { email, name: name || email, role, status: 'active' }));
  }

  let created;
  try {
    created = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: name || email }
    });
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Không thể tạo tài khoản trong Supabase Auth' });
  }
  if (created.error) return res.status(400).json({ error: created.error.message });

  const { data, error } = await supabase
    .from('profiles')
    .insert({ id: created.data.user.id, full_name: name || email, role, status: 'active' })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });

  res.status(201).json({ id: data.id, email, name: data.full_name, role: data.role, status: data.status });
});

router.patch('/accounts/:id', requireAdmin, async (req, res) => {
  const patch = req.body || {};
  if (patch.role && !['customer', 'staff', 'admin'].includes(patch.role)) {
    return res.status(400).json({ error: 'Vai trò tài khoản không hợp lệ' });
  }

  if (!dbEnabled()) {
    const account = store.update('accounts', req.params.id, patch);
    return account ? res.json(account) : res.status(404).json({ error: 'Không tìm thấy tài khoản' });
  }

  if (patch.email) {
    let updated;
    try {
      updated = await supabase.auth.admin.updateUserById(req.params.id, { email: patch.email });
    } catch (error) {
      return res.status(502).json({ error: error.message || 'Không thể cập nhật email trong Supabase Auth' });
    }
    if (updated.error) return res.status(400).json({ error: updated.error.message });
  }

  const profilePatch = {};
  if (patch.name) profilePatch.full_name = patch.name;
  if (patch.role) profilePatch.role = patch.role;
  if (patch.status) profilePatch.status = patch.status;

  if (!Object.keys(profilePatch).length) return res.json({ id: req.params.id, email: patch.email });
  const { data, error } = await supabase.from('profiles').update(profilePatch).eq('id', req.params.id).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ id: data.id, name: data.full_name, role: data.role, status: data.status });
});

router.delete('/accounts/:id', requireAdmin, async (req, res) => {
  if (!dbEnabled()) {
    return store.remove('accounts', req.params.id)
      ? res.status(204).end()
      : res.status(404).json({ error: 'Không tìm thấy tài khoản' });
  }

  let result;
  try {
    result = await supabase.auth.admin.deleteUser(req.params.id);
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Không thể xóa tài khoản trong Supabase Auth' });
  }
  const { error } = result;
  if (error) return res.status(400).json({ error: error.message });
  res.status(204).end();
});

module.exports = router;
