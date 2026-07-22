/**
 * ARDOC – Zusatz-Verzeichnisse (projektweit, lokal gespeichert).
 *
 * Geräteliste, Planliste und Restaurierungs-/Konservierungsverzeichnis sind in
 * deutschen Grabungsrichtlinien (z. B. Hessen ab 01.01.2025) gefordert, aber
 * projekt-/verwaltungsspezifisch. Sie werden hier als einfache, editierbare
 * Listen im localStorage gehalten und beim Verzeichnis-Export als CSV ins ZIP
 * gelegt – CSV im gleichen Format wie die Pflichtlisten (Semikolon, UTF-8 BOM).
 */

const KEYS = {
  geraete: 'ardoc-aux-geraete',
  plaene: 'ardoc-aux-plaene',
  restaurierung: 'ardoc-aux-restaurierung',
};

// Spalten je Liste (Reihenfolge = CSV-Spalten)
export const AUX_DEFS = {
  geraete: {
    file: '06_Geraeteliste.csv',
    title: 'Geräteliste',
    cols: ['Gerät', 'Hersteller/Typ', 'Seriennr.', 'Einsatzzweck'],
    keys: ['geraet', 'typ', 'seriennr', 'zweck'],
  },
  plaene: {
    file: '07_Planliste.csv',
    title: 'Planliste',
    cols: ['Plannr.', 'Bezeichnung', 'Art', 'Maßstab', 'Datum', 'Bearbeiter'],
    keys: ['nr', 'bezeichnung', 'art', 'massstab', 'datum', 'bearbeiter'],
  },
  restaurierung: {
    file: '08_Restaurierungsverzeichnis.csv',
    title: 'Restaurierungs-/Konservierungsverzeichnis',
    cols: ['Fund-Inventarnr.', 'Maßnahme', 'Datum', 'Bearbeiter/Werkstatt', 'Bemerkung'],
    keys: ['inventarnr', 'massnahme', 'datum', 'bearbeiter', 'bemerkung'],
  },
};

export function getAux(name) {
  try {
    const raw = localStorage.getItem(KEYS[name]);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function setAux(name, rows) {
  try {
    localStorage.setItem(KEYS[name], JSON.stringify(Array.isArray(rows) ? rows : []));
    return true;
  } catch {
    return false;
  }
}

function esc(v) {
  const s = v == null ? '' : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV-String (Semikolon, UTF-8 BOM, CRLF) für eine Zusatz-Liste. */
export function buildAuxCsv(name) {
  const def = AUX_DEFS[name];
  if (!def) return '';
  const rows = getAux(name);
  const header = ['Lfd', ...def.cols];
  const lines = [header.join(';')];
  rows.forEach((r, i) => {
    lines.push([i + 1, ...def.keys.map((k) => r[k])].map(esc).join(';'));
  });
  return '﻿' + lines.join('\r\n') + '\r\n';
}

/** Liefert { file, csv, count } für alle nicht-leeren Zusatz-Listen. */
export function buildAuxRegisters() {
  return Object.keys(AUX_DEFS)
    .map((name) => ({ name, def: AUX_DEFS[name], rows: getAux(name) }))
    .filter((x) => x.rows.length > 0)
    .map((x) => ({ file: x.def.file, csv: buildAuxCsv(x.name), count: x.rows.length, title: x.def.title }));
}
