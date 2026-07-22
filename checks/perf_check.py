#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ARDOC — Performance-/Bundle-Groessen-Check
Prueft die gebaute Ausgabe in dist/ auf zu grosse Bundles und unterscheidet
zwischen INITIAL-Last (laut index.html geladen) und NACHGELADENEN Lazy-Chunks.
Voraussetzung: vorher 'npm run build' ausfuehren.
Schwellen: einzelnes JS WARN >=500 kB, FAIL >=1500 kB; Initial-Last WARN >=1.3 MB.
Exit 1 bei FAIL.   ->   npm run build && python3 checks/perf_check.py

(Uebernommen & angepasst aus dem GeoQuest-Projekt.)
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
ASSETS = os.path.join(DIST, 'assets')

WARN_JS, FAIL_JS = 500, 1500   # kB pro Datei
WARN_INITIAL = 1.3             # MB initiale Last

def kb(n): return n / 1024
def mb(n): return n / (1024 * 1024)

print('=' * 60)
print(' ARDOC Performance-/Bundle-Check')
print('=' * 60)

if not os.path.isdir(ASSETS):
    print('  [FAIL] dist/assets fehlt – bitte zuerst "npm run build" ausfuehren.')
    sys.exit(1)

# Welche Chunks laedt die index.html initial? (Entry + modulepreload)
initial_names = set()
idx_html = os.path.join(DIST, 'index.html')
if os.path.exists(idx_html):
    html = open(idx_html, encoding='utf-8').read()
    initial_names = set(re.findall(r'assets/([A-Za-z0-9._-]+\.js)', html))

fails, warns = [], []
total_js = initial_js = lazy_js = 0
files = sorted(f for f in os.listdir(ASSETS) if f.endswith('.js'))

print('  JS-Bundles (I = initial, L = nachgeladen):')
for f in files:
    size = os.path.getsize(os.path.join(ASSETS, f))
    total_js += size
    is_initial = f in initial_names
    if is_initial: initial_js += size
    else: lazy_js += size
    tag = 'OK  '
    if kb(size) >= FAIL_JS:
        tag = 'FAIL'; fails.append(f'{f} {kb(size):.0f} kB')
    elif kb(size) >= WARN_JS and is_initial:
        tag = 'WARN'; warns.append(f'{f} {kb(size):.0f} kB (initial)')
    marker = 'I' if is_initial else 'L'
    print(f'    [{tag}] {marker}  {f:34} {kb(size):7.0f} kB')

css_total = sum(os.path.getsize(os.path.join(ASSETS, f)) for f in os.listdir(ASSETS) if f.endswith('.css'))
print(f'\n  CSS gesamt    : {kb(css_total):7.0f} kB')
print(f'  Initial-Last  : {mb(initial_js):7.2f} MB JS  (das laedt jeder Besuch sofort)')
print(f'  Nachgeladen   : {mb(lazy_js):7.2f} MB JS  (nur bei Bedarf, z.B. VR/Statistik/Export)')
print(f'  JS gesamt     : {mb(total_js):7.2f} MB')

if mb(initial_js) >= WARN_INITIAL:
    warns.append(f'Initial-Last {mb(initial_js):.2f} MB >= {WARN_INITIAL} MB')

print()
for w in warns: print('  [WARN] ' + w)
for f in fails: print('  [FAIL] ' + f)
if not fails and not warns:
    print('  Alle Bundles im gruenen Bereich.')
print(f"\n Ergebnis: {len(fails)} FAIL | {len(warns)} WARN")
sys.exit(1 if fails else 0)
