/**
 * ARDOC – Theme (Hell/Dunkel/System).
 * Setzt die Klasse „dark" am <html>-Element; das CSS in index.css übernimmt den Rest.
 * Standard ist „light" (die App ist bewusst für Sonnenlicht im Feld optimiert).
 */
const KEY = 'ardoc-theme';

function systemDark() {
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches; }
  catch { return false; }
}

export function getTheme() {
  try { return localStorage.getItem(KEY) || 'light'; }
  catch { return 'light'; }
}

export function applyTheme(theme) {
  const dark = theme === 'dark' || (theme === 'system' && systemDark());
  const el = document.documentElement;
  if (dark) el.classList.add('dark');
  else el.classList.remove('dark');
}

export function setTheme(theme) {
  try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  applyTheme(theme);
}

export function initTheme() {
  applyTheme(getTheme());
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getTheme() === 'system') applyTheme('system');
    });
  } catch { /* ignore */ }
}
