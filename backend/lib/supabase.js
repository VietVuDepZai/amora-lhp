const path = require('path');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const configured = Boolean(url && key);

const supabase = configured
  ? createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

// Keep password sessions off the shared service-role database client.
function createAuthClient() {
  if (!configured) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

const status = {
  configured,
  available: false,
  checked: false,
  error: configured ? null : 'Chưa cấu hình SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY'
};

async function probe() {
  if (!configured || !supabase) {
    status.checked = true;
    return status;
  }

  try {
    const { error } = await supabase.from('products').select('id', { count: 'exact', head: true }).limit(1);
    if (error) {
      status.available = false;
      status.error = error.code === '42501'
        ? 'Thiếu quyền service_role trên schema public. Chạy backend/supabase/grant_service_role.sql trong Supabase SQL Editor.'
        : error.message || error.hint || error.code || 'Không thể truy cập Supabase';
    } else {
      status.available = true;
      status.error = null;
    }
  } catch (error) {
    status.available = false;
    status.error = error.message || 'Không thể kết nối Supabase';
  }

  status.checked = true;
  return status;
}

function dbEnabled() {
  return status.configured && status.available;
}

function normalizeVnd(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 0;
  return amount > 0 && amount < 1000 ? Math.round(amount * 25000) : Math.round(amount);
}

function getStatus() {
  return { ...status };
}

module.exports = { supabase, configured, createAuthClient, probe, dbEnabled, getStatus, normalizeVnd };
