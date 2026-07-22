/**
 * ARDOC – Projektbezogene Listenwerte (kontrolliert erweiterbar).
 *
 * Standard-konform nach üblicher Praxis (Getty-AAT / ARIADNE / nfdi4objects):
 * Die kontrollierten Vokabulare bleiben die Basis. Projekte dürfen eigene
 * Begriffe NUR für ausgewählte, projektspezifische Kategorien ergänzen. Jeder
 * eigene Begriff wird als „eigen" markiert und kann auf einen Standardbegriff
 * abgebildet werden (Mapping, vgl. skos:closeMatch) – so bleibt die
 * Vergleichbarkeit und die Gültigkeit der Norm-Exporte erhalten.
 *
 * NICHT erweiterbar (an Normen/Technik gebunden): Epochen, Koordinatensystem,
 * Mess-Methode, Status.
 *
 * Speicherform (localStorage 'ardoc-custom-lists'):
 *   { [category]: [ { value: 'Eigenbegriff', mapped: 'Standardbegriff'|'' } ] }
 */
const LS_KEY = 'ardoc-custom-lists';

// Erlaubte, projektspezifische Kategorien (Schlüssel + i18n-Label-Key).
export const CUSTOM_CATEGORIES = [
  { key: 'findType', label: 'cl.cat.findType' },
  { key: 'findCategory', label: 'cl.cat.findCategory' },
  { key: 'material', label: 'cl.cat.material' },
  { key: 'contextType', label: 'cl.cat.contextType' },
  { key: 'condition', label: 'cl.cat.condition' },
  { key: 'sampleType', label: 'cl.cat.sampleType' },
  { key: 'datingMethod', label: 'cl.cat.datingMethod' },
];
const ALLOWED = new Set(CUSTOM_CATEGORIES.map((c) => c.key));

export function getAllCustomLists() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

/** Eigene Einträge einer Kategorie: [{ value, mapped }]. */
export function getCustomEntries(category) {
  if (!ALLOWED.has(category)) return [];
  const list = getAllCustomLists()[category];
  return Array.isArray(list) ? list.filter((e) => e && e.value) : [];
}

/** Nur die eigenen Werte (Strings). */
export function getCustomValues(category) {
  return getCustomEntries(category).map((e) => e.value);
}

export function setCustomEntries(category, entries) {
  if (!ALLOWED.has(category)) return;
  const all = getAllCustomLists();
  all[category] = (entries || []).filter((e) => e && e.value).map((e) => ({
    value: String(e.value).trim(),
    mapped: e.mapped ? String(e.mapped).trim() : '',
  }));
  try { localStorage.setItem(LS_KEY, JSON.stringify(all)); } catch { /* ignore */ }
}

export function addCustomEntry(category, value, mapped = '') {
  const v = String(value || '').trim();
  if (!ALLOWED.has(category) || !v) return;
  const entries = getCustomEntries(category);
  if (entries.some((e) => e.value.toLowerCase() === v.toLowerCase())) return; // Dublette
  entries.push({ value: v, mapped: mapped || '' });
  setCustomEntries(category, entries);
}

export function removeCustomEntry(category, value) {
  setCustomEntries(category, getCustomEntries(category).filter((e) => e.value !== value));
}

/** True, wenn der Wert ein projekteigener (nicht-normierter) ist. */
export function isCustomValue(category, value) {
  return getCustomValues(category).includes(value);
}

/** Zugeordneter Standardbegriff (oder '' wenn keiner/nicht eigen). */
export function mappedStandard(category, value) {
  const e = getCustomEntries(category).find((x) => x.value === value);
  return e ? (e.mapped || '') : '';
}

/**
 * Standardliste + eigene Werte (eigene hinten angehängt, ohne Dubletten).
 * @param {string[]} standard – die kontrollierte Standardliste
 */
export function mergedList(category, standard) {
  const std = Array.isArray(standard) ? standard : [];
  const extra = getCustomValues(category).filter((v) => !std.includes(v));
  return [...std, ...extra];
}
