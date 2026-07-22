import db from '../db';
import { toWgs84, isProjected } from './projection';

/**
 * ARDOC – CSV-Import bestehender Funddaten.
 * Erkennt gängige Spaltenüberschriften (deutsch/englisch) und legt Funde lokal an.
 * Unbekannte Spalten landen in find.custom.
 */

// Spalten-Mapping: Überschrift (klein) → Fund-Feld
const MAP = {
  inventarnummer: 'inventoryNumber', inventarnr: 'inventoryNumber', 'inventory number': 'inventoryNumber', inventorynumber: 'inventoryNumber', inv: 'inventoryNumber',
  grabung: 'siteName', grabungsname: 'siteName', site: 'siteName', sitename: 'siteName', fundstelle: 'siteName',
  befund: 'context', kontext: 'context', context: 'context', schicht: 'context',
  fundtyp: 'findType', typ: 'findType', findtype: 'findType', type: 'findType', fundgattung: 'findType',
  material: 'material',
  epoche: 'epoch', periode: 'epoch', epoch: 'epoch',
  datum: 'findDate', funddatum: 'findDate', date: 'findDate',
  finder: 'finder',
  erhaltung: 'condition', condition: 'condition',
  status: 'status',
  länge: 'lengthMm', laenge: 'lengthMm', length: 'lengthMm',
  breite: 'widthMm', width: 'widthMm',
  höhe: 'heightMm', hoehe: 'heightMm', height: 'heightMm',
  gewicht: 'weightG', weight: 'weightG',
  lat: 'latitude', latitude: 'latitude', breitengrad: 'latitude',
  lng: 'longitude', lon: 'longitude', longitude: 'longitude', längengrad: 'longitude', laengengrad: 'longitude',
  interpretation: 'interpretation', datierung: 'interpretation',
  notiz: 'notes', notizen: 'notes', notes: 'notes', bemerkung: 'notes',
  lagerort: 'storageLocation', verbleib: 'storageLocation', storage: 'storageLocation',
  anzahl: 'quantity', stückzahl: 'quantity', stueckzahl: 'quantity', quantity: 'quantity',
  farbe: 'color', color: 'color',
};
const NUMERIC = new Set(['lengthMm', 'widthMm', 'heightMm', 'weightG', 'latitude', 'longitude', 'quantity']);

export function parseCsv(text) {
  // Robust genug für Anführungszeichen und ; oder , als Trenner.
  const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let field = '', row = [], inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === sep) { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (ch !== '\r') field += ch;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/**
 * R10 – Import von Vermessungspunkten (Total-Station/GNSS) aus CSV.
 * Erkennt Punktnummer und Koordinaten. Geografische Koordinaten (lat/lng)
 * werden direkt übernommen; lokale Koordinaten (Rechts-/Hochwert E/N) werden
 * als Zusatzangaben gespeichert. Jeder Punkt wird als Fund vom Typ
 * „Vermessungspunkt" angelegt.
 */
const SURVEY_MAP = {
  punkt: 'pn', point: 'pn', punktnummer: 'pn', pnr: 'pn', nr: 'pn', id: 'pn', name: 'pn',
  lat: 'lat', latitude: 'lat', breitengrad: 'lat',
  lng: 'lng', lon: 'lng', longitude: 'lng', längengrad: 'lng', laengengrad: 'lng',
  z: 'z', höhe: 'z', hoehe: 'z', h: 'z', elevation: 'z', height: 'z',
  rechtswert: 'e', easting: 'e', e: 'e', x: 'e',
  hochwert: 'n', northing: 'n', n: 'n', y: 'n',
};
export async function importSurveyPoints(file, crs = '') {
  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { count: 0 };
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const now = new Date().toISOString();
  const proj = isProjected(crs);
  let count = 0;
  for (let r = 1; r < rows.length; r++) {
    const m = {};
    headers.forEach((h, ci) => { const key = SURVEY_MAP[h]; if (key) m[key] = (rows[r][ci] ?? '').trim(); });
    if (!m.pn && !m.lat && !m.e) continue;
    const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
    const find = {
      inventoryNumber: m.pn || `P-${r}`,
      findType: 'Vermessungspunkt',
      status: 'Erfasst',
      latitude: num(m.lat),
      longitude: num(m.lng),
      elevation: num(m.z),
      coordMethod: 'total-station',
      coordCrs: crs || '',
      custom: {},
      photos: [],
      createdAt: now, updatedAt: now,
    };
    if (m.e) find.custom.rechtswert = m.e;
    if (m.n) find.custom.hochwert = m.n;
    // Rechts-/Hochwert in WGS84 umrechnen, damit der Punkt auf der Karte erscheint.
    if (find.latitude == null && m.e && m.n && proj) {
      const w = await toWgs84(m.e, m.n, crs);
      if (w) { find.latitude = w.lat; find.longitude = w.lng; }
    }
    await db.finds.add(find);
    count++;
  }
  return { count };
}

export async function importFindsFromCsv(file) {
  const text = await file.text();
  const rows = parseCsv(text);
  if (rows.length < 2) return { count: 0, skipped: 0 };
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const now = new Date().toISOString();
  let count = 0;
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const find = { custom: {}, createdAt: now, updatedAt: now, status: 'Erfasst', photos: [] };
    headers.forEach((h, ci) => {
      const val = (cells[ci] ?? '').trim();
      if (val === '') return;
      const field = MAP[h];
      if (field) {
        find[field] = NUMERIC.has(field) ? (isNaN(parseFloat(val)) ? null : parseFloat(val)) : val;
      } else {
        find.custom[h] = val;
      }
    });
    if (!find.inventoryNumber && !find.findType && !find.material) continue; // leere Zeile
    await db.finds.add(find);
    count++;
  }
  return { count, skipped: rows.length - 1 - count };
}
