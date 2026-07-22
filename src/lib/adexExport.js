import db from '../db';

/**
 * ARDOC – ADeX-Export (Archäologischer DateneXport)
 *
 * ADeX ist der Standard der Kommission „Archäologie und Informationssysteme"
 * des Verbandes der Landesarchäologien zum Austausch georeferenzierter
 * archäologischer Fachdaten zwischen Denkmalämtern, Hochschulen und Museen.
 * Wir erzeugen die Datentabelle als CSV (Version 1.x: Punktgeometrie je
 * Fundstelle) mit den genormten Kurz-Feldnamen.
 *
 * Mapping: Jeder Fund MIT Koordinaten wird zu einer ADeX-Archäologiefläche
 * (zentraler Punkt). Funde ohne Koordinaten können nicht exportiert werden
 * (Georeferenzierung ist Pflicht) und werden gezählt zurückgemeldet.
 *
 * Koordinaten: ARDOC speichert WGS84 (EPSG:4326). X = geogr. Länge, Y = Breite.
 * Für Länder, die ETRS89/UTM32 (EPSG:25832) verlangen, kann in einem GIS
 * umprojiziert werden – das Feld KOO_REFSYS hält den Referenz-Code fest.
 */

// Feldreihenfolge der ADeX-Datentabelle (genormte Kurznamen).
export const ADEX_FIELDS = [
  // Baustein 1 – Generelle Angaben
  'ADEX_ID', 'BEZEICHNG', 'FLAECH_ART', 'ERFASS_DAT', 'AENDER_DAT',
  'ANSPRECHP', 'DAT_QUELLE', 'BERECHTIG', 'COPYRIGHT', 'ZUSATZ',
  // Baustein 2 – Georeferenzierung
  'KOO_REFSYS', 'X_KOORD', 'Y_KOORD', 'X_VON', 'Y_VON', 'X_BIS', 'Y_BIS',
  'GENAUIGK', 'GENAUIGK_T', 'GDE_KENN', 'GDE_NAME',
  // Baustein 3 – Typ / Zeit
  'TYP_GROB', 'TYP_FEIN', 'TYP_ERLAEU', 'DAT_GROB', 'DAT_FEIN', 'DAT_ERLAEU',
];

// ARDOC-Epoche → grobe ADeX-Datierung (bundeseinheitliche Liste, Pflichtfeld DAT_GROB).
const DAT_GROB_MAP = {
  'Paläolithikum': 'Paläolithikum',
  'Altsteinzeit': 'Paläolithikum',
  'Mesolithikum': 'Mesolithikum',
  'Mittelsteinzeit': 'Mesolithikum',
  'Neolithikum': 'Neolithikum',
  'Jungsteinzeit': 'Neolithikum',
  'Kupferzeit': 'Neolithikum',
  'Bronzezeit': 'Bronzezeit',
  'Eisenzeit': 'Eisenzeit',
  'Hallstattzeit': 'Eisenzeit',
  'Latènezeit': 'Eisenzeit',
  'Römische Kaiserzeit': 'Römische Kaiserzeit',
  'Römisch': 'Römische Kaiserzeit',
  'Frührömisch': 'Römische Kaiserzeit',
  'Mittelrömisch': 'Römische Kaiserzeit',
  'Spätrömisch': 'Römische Kaiserzeit',
  'Frühmittelalter': 'Frühmittelalter',
  'Hochmittelalter': 'Hochmittelalter',
  'Spätmittelalter': 'Spätmittelalter',
  'Mittelalter': 'Mittelalter',
  'Neuzeit': 'Neuzeit',
  'Frühe Neuzeit': 'Neuzeit',
  'Moderne': 'Neuzeit',
};

// Befundtyp/Kontext → grobe ADeX-Befundansprache (Pflichtfeld TYP_GROB).
// Standard für Einzelobjekte ist „Einzelfund" (immer gültig).
const TYP_GROB_MAP = {
  'Siedlung': 'Siedlung',
  'Grab': 'Bestattung',
  'Grube': 'Siedlung',
  'Mauer': 'Bauwerk',
  'Gebäude': 'Bauwerk',
  'Brunnen': 'Siedlung',
  'Graben': 'Befestigung',
  'Wall': 'Befestigung',
  'Ofen': 'Produktion',
};

function datGrob(epoch) {
  if (!epoch) return 'unbekannt';
  if (DAT_GROB_MAP[epoch]) return DAT_GROB_MAP[epoch];
  const e = epoch.toLowerCase();
  const key = Object.keys(DAT_GROB_MAP).find((k) => e.includes(k.toLowerCase()));
  return key ? DAT_GROB_MAP[key] : 'unbekannt';
}

function typGrob(find) {
  const src = find.contextType || find.context || '';
  if (TYP_GROB_MAP[src]) return TYP_GROB_MAP[src];
  const s = String(src).toLowerCase();
  const key = Object.keys(TYP_GROB_MAP).find((k) => s.includes(k.toLowerCase()));
  return key ? TYP_GROB_MAP[key] : 'Einzelfund';
}

// CSV-Feld nach RFC-Regeln maskieren (Trennzeichen Semikolon, deutsche Konvention).
function esc(v) {
  const s = v == null ? '' : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function rowFor(find, opts) {
  const id = find.inventoryNumber || find.id || '';
  const rec = {
    ADEX_ID: `${opts.countryPrefix}-${id}`,
    BEZEICHNG: [find.siteName, find.findType].filter(Boolean).join(', '),
    FLAECH_ART: 'Archäologiefläche',
    ERFASS_DAT: (find.createdAt || '').slice(0, 10),
    AENDER_DAT: (find.updatedAt || find.createdAt || '').slice(0, 10),
    ANSPRECHP: find.finder || opts.contact,
    DAT_QUELLE: 'ARDOC',
    BERECHTIG: '',
    COPYRIGHT: opts.copyright,
    ZUSATZ: find.interpretation || '',
    KOO_REFSYS: '4326',
    X_KOORD: find.longitude,
    Y_KOORD: find.latitude,
    X_VON: '', Y_VON: '', X_BIS: '', Y_BIS: '',
    GENAUIGK: find.gpsAccuracy != null ? find.gpsAccuracy : '',
    GENAUIGK_T: '',
    GDE_KENN: '',
    GDE_NAME: '',
    TYP_GROB: typGrob(find),
    TYP_FEIN: find.findType || '',
    TYP_ERLAEU: find.findCategory || '',
    DAT_GROB: datGrob(find.epoch),
    DAT_FEIN: find.epoch || '',
    DAT_ERLAEU: [find.datingMethod, find.datingCertainty].filter(Boolean).join('; '),
  };
  return ADEX_FIELDS.map((f) => esc(rec[f])).join(';');
}

/**
 * Erzeugt die ADeX-Datentabelle als CSV-String (UTF-8). Nur Funde mit
 * Koordinaten. Gibt { csv, exported, skipped } zurück.
 */
export function buildAdexCsv(finds, options = {}) {
  const opts = {
    countryPrefix: options.countryPrefix || 'DE',
    copyright: options.copyright || 'Team Maßbots Walldorf',
    contact: options.contact || '',
  };
  const withCoords = (finds || []).filter(
    (f) => f.latitude != null && f.longitude != null
  );
  const header = ADEX_FIELDS.join(';');
  const lines = withCoords.map((f) => rowFor(f, opts));
  const csv = [header, ...lines].join('\r\n') + '\r\n';
  return { csv, exported: withCoords.length, skipped: (finds || []).length - withCoords.length };
}

/** Lädt die ADeX-CSV herunter (UTF-8 mit BOM für Excel/GIS). */
export async function downloadAdex(options = {}) {
  const finds = await db.finds.toArray();
  const { csv, exported, skipped } = buildAdexCsv(finds, options);
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-adex-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { exported, skipped };
}
