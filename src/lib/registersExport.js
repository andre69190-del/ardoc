import JSZip from 'jszip';
import db from '../db';
import { buildAuxRegisters } from './auxRegisters';

/**
 * ARDOC – Standard-Verzeichnisse (Pflichtbestandteile der Grabungsdokumentation).
 *
 * Erzeugt die genormten Listen als CSV (Semikolon, UTF-8 mit BOM für Excel) und
 * bündelt sie in einem ZIP: Fundliste, Befundliste, Fotoliste, Probenverzeichnis,
 * Zeichnungsverzeichnis. Orientiert an den Richtlinien des Verbandes der
 * Landesarchäologien (z. B. Hessen, Berlin, Niedersachsen).
 */

function esc(v) {
  const s = v == null ? '' : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function csv(headers, rows) {
  const lines = [headers.join(';'), ...rows.map((r) => r.map(esc).join(';'))];
  return '﻿' + lines.join('\r\n') + '\r\n';
}
const d10 = (s) => (s || '').slice(0, 10);
const isDrawing = (label) => /skizze|profil|zeichn|drawing|section/i.test(label || '');

/** Baut die fünf Verzeichnisse als CSV-Strings + Zählungen. */
export function buildRegisters(finds, contexts) {
  finds = finds || [];
  contexts = contexts || [];

  const fundliste = csv(
    ['Lfd', 'Inventarnr', 'Grabung', 'Befund', 'Fundtyp', 'Material', 'Munsell', 'Epoche', 'Datierung/Interpretation', 'Datum', 'Finder', 'Erhaltung', 'Status', 'L_mm', 'B_mm', 'H_mm', 'Gewicht_g', 'Lat', 'Lon'],
    finds.map((f, i) => [i + 1, f.inventoryNumber, f.siteName, f.context, f.findType, f.material, f.munsell, f.epoch, f.interpretation, d10(f.findDate), f.finder, f.condition, f.status, f.lengthMm, f.widthMm, f.heightMm, f.weightG, f.latitude, f.longitude])
  );

  const befundliste = csv(
    ['Lfd', 'Befundnr', 'Typ', 'Beschreibung', 'Erstellt'],
    contexts.map((c, i) => [i + 1, c.number, c.type, c.description, d10(c.createdAt)])
  );

  const fotoRows = [];
  const zeichRows = [];
  for (const f of finds) {
    for (const p of (f.photos || [])) {
      const row = [f.inventoryNumber, p.label, f.siteName, f.context, d10(f.findDate || f.createdAt), f.finder];
      if (isDrawing(p.label)) zeichRows.push(row); else fotoRows.push(row);
    }
  }
  const fotoliste = csv(
    ['Lfd', 'Fund-Inventarnr', 'Motiv/Bezeichnung', 'Grabung', 'Befund', 'Datum', 'Bearbeiter'],
    fotoRows.map((r, i) => [i + 1, ...r])
  );
  const zeichnungsverzeichnis = csv(
    ['Lfd', 'Fund-Inventarnr', 'Bezeichnung', 'Grabung', 'Befund', 'Datum', 'Bearbeiter'],
    zeichRows.map((r, i) => [i + 1, ...r])
  );

  const sampleFinds = finds.filter((f) => f.isSample);
  const probenverzeichnis = csv(
    ['Lfd', 'Fund-Inventarnr', 'Probentyp', 'Material', 'Grabung', 'Befund', 'Datum'],
    sampleFinds.map((f, i) => [i + 1, f.inventoryNumber, f.sampleType, f.material, f.siteName, f.context, d10(f.findDate)])
  );

  return {
    fundliste, befundliste, fotoliste, zeichnungsverzeichnis, probenverzeichnis,
    counts: {
      finds: finds.length, contexts: contexts.length,
      photos: fotoRows.length, drawings: zeichRows.length, samples: sampleFinds.length,
    },
  };
}

function readme(c) {
  return (
    'ARDOC – Verzeichnisse der Grabungsdokumentation\n' +
    '================================================\n\n' +
    `Erstellt: ${new Date().toLocaleString('de-DE')}\n\n` +
    'Enthaltene Listen (Pflichtbestandteile):\n' +
    `  01_Fundliste.csv              – ${c.finds} Funde\n` +
    `  02_Befundliste.csv            – ${c.contexts} Befunde\n` +
    `  03_Fotoliste.csv              – ${c.photos} Fotos\n` +
    `  04_Probenverzeichnis.csv      – ${c.samples} Proben\n` +
    `  05_Zeichnungsverzeichnis.csv  – ${c.drawings} Zeichnungen\n\n` +
    'CSV: Semikolon-getrennt, UTF-8 mit BOM (öffnet direkt in Excel/LibreOffice).\n\n' +
    'Hinweis: Geräteliste, Restaurierungsverzeichnis, Planliste, Pressespiegel,\n' +
    'Übergabeprotokoll und die Urheberrechts-Verwaltung sind projekt-/\n' +
    'verwaltungsspezifisch und je nach Landesvorgabe separat zu führen.\n\n' +
    'Orientiert an den Richtlinien des Verbandes der Landesarchäologien.\n'
  );
}

/** Lädt alle Verzeichnisse als ZIP herunter. */
export async function downloadRegisters() {
  const finds = await db.finds.toArray();
  const contexts = (await db.contexts?.toArray?.()) || [];
  const r = buildRegisters(finds, contexts);

  const zip = new JSZip();
  zip.file('01_Fundliste.csv', r.fundliste);
  zip.file('02_Befundliste.csv', r.befundliste);
  zip.file('03_Fotoliste.csv', r.fotoliste);
  zip.file('04_Probenverzeichnis.csv', r.probenverzeichnis);
  zip.file('05_Zeichnungsverzeichnis.csv', r.zeichnungsverzeichnis);
  // Zusatz-Verzeichnisse (Geräte-/Plan-/Restaurierungsliste), falls gepflegt
  for (const aux of buildAuxRegisters()) {
    zip.file(aux.file, aux.csv);
  }
  zip.file('LIESMICH.txt', readme(r.counts));

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-verzeichnisse-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return r.counts;
}
