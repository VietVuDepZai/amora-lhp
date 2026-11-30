const { dbEnabled, supabase } = require('../lib/supabase');
const { getSession } = require('../lib/session');

function bearer(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

async function loadUser(req) {
  const token = bearer(req);
  if (!token) return null;

  if (!dbEnabled() || token.startsWith('demo_')) {
    const session = getSession(token);
    if (!session) return null;
    return { id: session.id, email: session.email, role: session.role, name: session.name };
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', data.user.id)
    .maybeSingle();

  return {
    id: data.user.id,
    email: data.user.email,
    role: profile?.role || 'customer',
    name: profile?.full_name || data.user.email
  };
}

async function requireAuth(req, res, next) {
  const user = await loadUser(req);
  if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập' });
  req.user = user;
  next();
}

async function requireAdmin(req, res, next) {
  const user = await loadUser(req);
  if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập' });
  if (user.role !== 'admin') return res.status(403).json({ error: 'Bạn cần quyền quản trị viên' });
  req.user = user;
  next();
}

async function requireStaff(req, res, next) {
  const user = await loadUser(req);
  if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập' });
  if (!['admin', 'staff'].includes(user.role)) return res.status(403).json({ error: 'Bạn cần quyền nhân viên để quản lý đơn hàng' });
  req.user = user;
  next();
}

module.exports = { requireAuth, requireAdmin, requireStaff, bearer, loadUser };
