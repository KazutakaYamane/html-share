// 設定は端末ごと。localStorage はホストごとに分かれるので、閲覧面と共有する値は Cookie（COOKIE_DOMAIN）で持つ
(() => {
  const KEY = 'kyoyukun-theme';
  const COOKIE_DOMAIN = '__THEME_COOKIE_DOMAIN__';
  const root = document.documentElement;
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const read = () => {
    const m = document.cookie.match(/(?:^|;\s*)kyoyukun-theme=(auto|light|dark)/);
    if (m) return m[1];
    try { const v = localStorage.getItem(KEY); if (v === 'light' || v === 'dark') return v; } catch { /* 保存できない端末は自動 */ }
    return 'auto';
  };
  const apply = () => {
    const mode = read();
    const dark = mode === 'dark' || (mode === 'auto' && !!mq && mq.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.themeMode = mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      if (!meta.dataset.light) meta.dataset.light = meta.content;
      meta.content = dark ? '#0b1419' : meta.dataset.light;
    }
  };
  apply();
  if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', apply);
  addEventListener('pageshow', apply);
  addEventListener('storage', apply);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
  window.kyoyukunTheme = {
    get: read,
    set(mode) {
      const value = mode === 'light' || mode === 'dark' ? mode : 'auto';
      const domain = COOKIE_DOMAIN && (location.hostname === COOKIE_DOMAIN || location.hostname.endsWith(`.${COOKIE_DOMAIN}`))
        ? `; Domain=${COOKIE_DOMAIN}` : '';
      document.cookie = `${KEY}=${value}; Path=/; Max-Age=31536000; SameSite=Lax; Secure${domain}`;
      try { localStorage.setItem(KEY, value); } catch { /* 保存できない端末は Cookie だけ */ }
      apply();
    },
  };
})();
