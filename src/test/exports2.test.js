import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { buildRegisters } from '../lib/registersExport';
import { buildShapefileZip } from '../lib/shapefileExport';

const sampleFinds = [
  {
    inventoryNumber: 'A-1', siteName: 'Walldorf', context: 'Bef. 5',
    findType: 'keramik', material: 'Ton', epoch: 'roemisch',
    findDate: '2026-06-10T08:00:00Z', finder: 'Andre',
    latitude: 49.3, longitude: 8.64, isSample: false,
    photos: [{ label: 'Übersicht' }, { label: 'Profilzeichnung' }],
  },
  {
    inventoryNumber: 'A-2', siteName: 'Walldorf; Schnitt 2', context: 'Bef. 6',
    findType: 'knochen', material: 'Knochen', findDate: '2026-06-10T09:00:00Z',
    finder: 'Andre', isSample: true, sampleType: 'C14',
    photos: [{ label: 'Detail' }],
    // keine Koordinaten -> wird im Shapefile übersprungen
  },
];
const sampleContexts = [
  { number: '5', type: 'grube', description: 'Abfallgrube', createdAt: '2026-06-01T00:00:00Z' },
];

describe('Verzeichnisse-Export (buildRegisters)', () => {
  const r = buildRegisters(sampleFinds, sampleContexts);

  it('zählt Funde, Befunde, Proben korrekt', () => {
    expect(r.counts.finds).toBe(2);
    expect(r.counts.contexts).toBe(1);
    expect(r.counts.samples).toBe(1);
  });

  it('trennt Fotos von Zeichnungen anhand der Bezeichnung', () => {
    // 3 Bilder gesamt; "Profilzeichnung" zählt als Zeichnung
    expect(r.counts.photos).toBe(2);
    expect(r.counts.drawings).toBe(1);
  });

  it('liefert CSV mit BOM und CRLF-Zeilenenden', () => {
    expect(r.fundliste.startsWith('﻿')).toBe(true);
    expect(r.fundliste).toContain('\r\n');
  });

  it('maskiert Semikolon-haltige Werte in Anführungszeichen', () => {
    // siteName "Walldorf; Schnitt 2" enthält ein Semikolon
    expect(r.fundliste).toContain('"Walldorf; Schnitt 2"');
  });

  it('nimmt nur Proben (isSample) ins Probenverzeichnis auf', () => {
    expect(r.probenverzeichnis).toContain('A-2');
    expect(r.probenverzeichnis).not.toContain('A-1');
  });
});

describe('Shapefile-Export (buildShapefileZip)', () => {
  it('exportiert nur Funde mit Koordinaten und meldet übersprungene', async () => {
    const { blob, exported, skipped } = await buildShapefileZip(sampleFinds);
    expect(exported).toBe(1);
    expect(skipped).toBe(1);
    expect(blob.size).toBeGreaterThan(0);
  });

  it('enthält die fünf Shapefile-Bestandteile', async () => {
    const { blob } = await buildShapefileZip(sampleFinds);
    const zip = await JSZip.loadAsync(blob);
    const names = Object.keys(zip.files).sort();
    expect(names).toEqual([
      'ardoc_funde.cpg', 'ardoc_funde.dbf', 'ardoc_funde.prj',
      'ardoc_funde.shp', 'ardoc_funde.shx',
    ]);
  });

  it('schreibt einen gültigen .shp-Datei-Code (Magic 9994)', async () => {
    const { blob } = await buildShapefileZip(sampleFinds);
    const zip = await JSZip.loadAsync(blob);
    const shp = await zip.file('ardoc_funde.shp').async('uint8array');
    const dv = new DataView(shp.buffer);
    expect(dv.getInt32(0, false)).toBe(9994); // Shapefile-Kennung (Big-Endian)
  });
});

describe('i18n-Wörterbuch ist symmetrisch (DE/EN)', () => {
  it('jeder Schlüssel kommt genau zweimal vor', () => {
    // Pfad ab Projektwurzel (vitest läuft im Projektordner) – robust gegen
    // unterschiedliche import.meta.url-Schemata in der Testumgebung.
    const src = readFileSync(path.resolve(process.cwd(), 'src/i18n/i18n.jsx'), 'utf8');
    // nur der Wörterbuch-Block zwischen "const dict = {" und dem Provider
    const start = src.indexOf('const dict = {');
    const end = src.indexOf('\nexport ', start);
    const body = src.slice(start, end === -1 ? undefined : end);
    const counts = {};
    // Schlüssel-Definitionen der Form 'foo.bar': am Zeilen-/Eintragsanfang
    const re = /'([a-zA-Z][a-zA-Z0-9_.]*)':/g;
    let m;
    while ((m = re.exec(body))) counts[m[1]] = (counts[m[1]] || 0) + 1;
    const asymmetric = Object.entries(counts).filter(([, n]) => n !== 2).map(([k, n]) => `${k}=${n}`);
    expect(asymmetric).toEqual([]);
  });
});
