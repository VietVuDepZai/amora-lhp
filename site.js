(function () {
  'use strict';

  const MODULE_URL = '/vendor/supabase-realtime.mjs';
  let publicConfigPromise;
  let realtimeClientPromise;
  let brandSubscription;
  const originalLogoMarkup = new WeakMap();

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[character]));
  }

  function safeSocialUrl(value, network) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value);
      const domains = network === 'facebook'
        ? ['facebook.com', 'fb.com', 'fb.me']
        : ['instagram.com'];
      const validHost = domains.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));
      return url.protocol === 'https:' && validHost && !url.username && !url.password ? url.href : '';
    } catch (error) {
      return '';
    }
  }

  function applySocialLinks(settings) {
    if (!settings) return;
    document.querySelectorAll('[data-social-link]').forEach((anchor) => {
      const network = anchor.dataset.socialLink;
      const url = safeSocialUrl(settings[`${network}_url`], network);
      anchor.hidden = !url;
      if (url) anchor.href = url;
      else anchor.removeAttribute('href');
    });
    document.querySelectorAll('[data-combo-contact]').forEach((container) => {
      container.hidden = !container.querySelector('[data-social-link]:not([hidden])');
    });
    document.querySelectorAll('[data-social-container]').forEach((container) => {
      container.hidden = !container.querySelector('[data-social-link]:not([hidden])');
    });
  }

  async function getPublicConfig() {
    if (!publicConfigPromise) {
      publicConfigPromise = fetch('/api/config/public', { cache: 'no-store' }).then(async (response) => {
        if (!response.ok) throw new Error('Không thể tải cấu hình công khai.');
        return response.json();
      });
    }
    return publicConfigPromise;
  }

  async function getRealtimeClient() {
    if (!realtimeClientPromise) {
      realtimeClientPromise = Promise.all([
        getPublicConfig(),
        import(MODULE_URL)
      ]).then(([config, module]) => {
        if (!config.supabaseUrl || !config.supabaseAnonKey) {
          throw new Error('Thiếu SUPABASE_URL hoặc SUPABASE_ANON_KEY để bật realtime.');
        }
        return module.createClient(config.supabaseUrl, config.supabaseAnonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          realtime: { params: { eventsPerSecond: 5 } }
        });
      });
    }
    return realtimeClientPromise;
  }

  async function subscribeRealtime(topic, event, callback) {
    const client = await getRealtimeClient();
    const channel = client.channel(topic, { config: { broadcast: { self: false } } });
    channel.on('broadcast', { event }, ({ payload }) => callback(payload));

    await new Promise((resolve, reject) => {
      let settled = false;
      const timeout = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error('Hết thời gian kết nối Supabase Realtime.'));
      }, 10000);

      channel.subscribe((status, error) => {
        if (status === 'SUBSCRIBED' && !settled) {
          settled = true;
          window.clearTimeout(timeout);
          resolve();
        } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status) && !settled) {
          settled = true;
          window.clearTimeout(timeout);
          reject(error || new Error(`Không thể đăng ký realtime (${status}).`));
        }
      });
    });

    return {
      channel,
      unsubscribe: () => client.removeChannel(channel)
    };
  }

  function applyBrand(settings) {
    if (!settings) return;
    if (window.Zenvora) window.Zenvora.settings = settings;
    const root = document.documentElement;
    if (/^#[0-9a-f]{6}$/i.test(settings.primary_color || '')) {
      root.style.setProperty('--st-brand-custom-color', settings.primary_color);
      root.dataset.brandCustom = 'true';
    }

    if (settings.brand_name) {
      if (window.Zenvora) window.Zenvora.brandName = settings.brand_name;
      document.querySelectorAll('[data-brand-name]').forEach((node) => {
        node.textContent = settings.brand_name;
      });
      if (!root.dataset.defaultTitle) root.dataset.defaultTitle = document.title;
      document.title = root.dataset.defaultTitle.replace(/Zenvora/g, settings.brand_name);
      document.querySelectorAll('[data-brand-title]').forEach((node) => {
        if (!node.dataset.defaultContent) node.dataset.defaultContent = node.content;
        node.content = node.dataset.defaultContent.replace(/Zenvora/g, settings.brand_name);
      });
      document.querySelectorAll('[data-brand-description]').forEach((node) => {
        if (!node.dataset.defaultContent) node.dataset.defaultContent = node.content;
        node.content = node.dataset.defaultContent.replace(/Zenvora/g, settings.brand_name);
      });
      document.querySelectorAll('[data-brand-aria]').forEach((node) => {
        node.setAttribute('aria-label', node.dataset.brandAria === 'home'
          ? `${settings.brand_name}, trang chủ`
          : `Trở về cửa hàng ${settings.brand_name}`);
      });
    }

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor && /^#[0-9a-f]{6}$/i.test(settings.primary_color || '')) {
      themeColor.content = settings.primary_color;
    }

    const brandIcon = document.getElementById('brandIcon');
    if (brandIcon) {
      if (settings.logo_url) {
        brandIcon.href = settings.logo_url;
        brandIcon.type = settings.logo_url.toLower()
          .endsWith('.svg') ? 'image/svg+xml' : 'image/png';
      } else {
        brandIcon.removeAttribute('href');
      }
    }

    applySocialLinks(settings);

    document.querySelectorAll('[data-brand-logo]').forEach((node) => {
      if (!originalLogoMarkup.has(node)) originalLogoMarkup.set(node, node.innerHTML);
      if (settings.logo_url) {
        node.dataset.hasLogo = 'true';
        node.innerHTML = `<img src="${escapeHtml(settings.logo_url)}" alt="">`;
      } else {
        delete node.dataset.hasLogo;
        node.innerHTML = originalLogoMarkup.get(node);
      }
    });
  }

  function hideAppLoader() {
    const loader = document.getElementById('appLoader');
    if (!loader || loader.dataset.leaving) return;
    loader.dataset.leaving = 'true';
    loader.classList.add('is-leaving');
    window.setTimeout(() => loader.remove(), 450);
  }

  async function loadBrand() {
    const response = await fetch('/api/settings', { cache: 'no-store' });
    if (!response.ok) throw new Error('Không thể tải cài đặt thương hiệu.');
    applyBrand(await response.json());
  }

  async function watchBrand() {
    if (brandSubscription) return;
    try {
      brandSubscription = await subscribeRealtime('store:brand', 'brand.updated', () => {
        loadBrand().catch((error) => console.error('Không thể đồng bộ thương hiệu:', error));
      });
    } catch (error) {
      console.error('Không thể đăng ký đồng bộ thương hiệu:', error);
    }
  }

  const brandReady = loadBrand();
  window.Zenvora = { brandName: 'Zenvora', getPublicConfig, subscribeRealtime, applyBrand, applySocialLinks, loadBrand, ready: brandReady, hideAppLoader };

  brandReady
    .then(watchBrand)
    .catch((error) => console.error('Không thể tải thương hiệu:', error));
})();
