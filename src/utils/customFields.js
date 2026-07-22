/**
 * ARDOC – Konfigurierbare Formularfelder (projektspezifisch).
 * Definitionen werden lokal gespeichert (pro Gerät/Projekt). Jedes Feld:
 *   { key: string, label: string, type: 'text' | 'number' }
 * Die Werte je Fund liegen in find.custom = { [key]: value }.
 */
const LS_KEY = 'ardoc-custom-fields';

export function getCustomFieldDefs() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((f) => f && f.key && f.label) : [];
  } catch {
    return [];
  }
}

export function setCustomFieldDefs(defs) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(defs || []));
  } catch {}
}

export function slugifyKey(label) {
  return (label || '')
    .toLowerCase()
    .replace(/[äöüß]/g, (m) => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }[m]))
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || ('feld_' + Date.now());
}
