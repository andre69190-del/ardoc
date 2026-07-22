#!/usr/bin/env node
/* ARDOC — Smoke-Test
 * Prueft, dass die gebaute App vollstaendig und ladbar ist:
 *   1. dist/index.html existiert und bindet ein JS-Modul ein
 *   2. Service Worker + Manifest sind im Build
 *   3. Das Haupt-Bundle enthaelt die Supabase-URL (Config korrekt eingebacken)
 *   4. Keine offensichtlich leeren JS-Bundles
 * Voraussetzung: vorher "npm run build".  ->  node checks/smoke_test.mjs
 * Exit 1 bei Problemen.
 *
 * (Idee uebernommen aus dem GeoQuest-Smoke-Test, angepasst auf den Vite-Build.)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, 'dist');
const fails = [];
const oks = [];

function ok(m) { oks.push(m); }
function fail(m) { fails.push(m); }

console.log('='.repeat(60));
console.log(' ARDOC Smoke-Test');
console.log('='.repeat(60));

if (!fs.existsSync(DIST)) {
  console.error('  [FAIL] dist/ fehlt – bitte zuerst "npm run build" ausfuehren.');
  process.exit(1);
}

// 1. index.html
const indexPath = path.join(DIST, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (/<script[^>]+type="module"/.test(html)) ok('index.html bindet JS-Modul ein');
  else fail('index.html bindet kein JS-Modul ein');
  if (/manifest\.json/.test(html)) ok('index.html verweist auf Manifest');
  else fail('index.html verweist nicht auf Manifest');
} else {
  fail('dist/index.html fehlt');
}

// 2. PWA-Dateien
for (const f of ['sw.js', 'manifest.json']) {
  if (fs.existsSync(path.join(DIST, f))) ok(`PWA-Datei vorhanden: ${f}`);
  else fail(`PWA-Datei fehlt: ${f}`);
}

// 3./4. JS-Bundles
const assets = path.join(DIST, 'assets');
let jsFiles = [];
if (fs.existsSync(assets)) {
  jsFiles = fs.readdirSync(assets).filter((f) => f.endsWith('.js'));
  // Nur wirklich leere (0-Byte) Dateien sind ein Fehler. Durch Code-Splitting
  // entstehen legitime Mini-Chunks (einzelne Icons) mit nur wenigen Bytes.
  const empty = jsFiles.filter((f) => fs.statSync(path.join(assets, f)).size === 0);
  if (jsFiles.length === 0) fail('keine JS-Bundles in dist/assets');
  else ok(`${jsFiles.length} JS-Bundles gebaut`);
  if (empty.length) fail(`leere (0-Byte) Bundles: ${empty.join(', ')}`);

  const all = jsFiles.map((f) => fs.readFileSync(path.join(assets, f), 'utf8')).join('');
  if (/\.supabase\.co/.test(all)) ok('Supabase-Config im Bundle eingebacken');
  else fail('Supabase-Config nicht im Bundle gefunden');
} else {
  fail('dist/assets fehlt');
}

console.log('');
for (const m of oks) console.log('  [OK]   ' + m);
for (const m of fails) console.log('  [FAIL] ' + m);
console.log(`\n Ergebnis: ${oks.length} OK / ${fails.length} FAIL`);
process.exit(fails.length ? 1 : 0);
