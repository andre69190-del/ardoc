#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ARDOC — Safety- / Security-Check
Statische Pruefung des Quellcodes auf typische Risiken:
  1. Geheime Schluessel im Code (service_role / sb_secret_ / private keys)
  2. XSS-/Injection-Muster (dangerouslySetInnerHTML, eval, innerHTML =, javascript:)
  3. .env-Schutz (steht .env in .gitignore? liegt versehentlich eine .env-Datei im Repo-Tracking?)
  4. Plausibilitaet der Seed-Koordinaten (lat -90..90, lng -180..180)
  5. Hinweis: Anzahl uebriggebliebener console.log
Exit 1 bei kritischen Befunden (1, 2, 4).   ->   python3 checks/safety_check.py

(Uebernommen & angepasst aus dem GeoQuest-Projekt audit_safety_check.py.)
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')

def iter_files(base, exts):
    for dp, _, fns in os.walk(base):
        for fn in fns:
            if os.path.splitext(fn)[1] in exts:
                yield os.path.join(dp, fn)

def rel(p):
    return os.path.relpath(p, ROOT)

src_files = list(iter_files(SRC, {'.js', '.jsx'})) if os.path.isdir(SRC) else []

# ── 1. Geheime Schluessel ────────────────────────────────────
SECRET_PATTERNS = [
    (re.compile(r'service_role'), 'service_role-Key'),
    (re.compile(r'sb_secret_[A-Za-z0-9_]+'), 'Supabase Secret-Key (sb_secret_)'),
    (re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----'), 'Privater Schluessel (PEM)'),
    (re.compile(r'eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}'), 'JWT-artiger Token'),
]
secret_hits = []
for p in src_files:
    txt = open(p, encoding='utf-8', errors='ignore').read()
    for pat, label in SECRET_PATTERNS:
        for mm in pat.finditer(txt):
            # service_role kann legitim in einem Kommentar/Hinweis stehen -> trotzdem melden
            secret_hits.append(f'{rel(p)}: {label}  ({mm.group(0)[:32]}...)')

# ── 2. XSS / gefaehrliche Muster ─────────────────────────────
XSS_PATTERNS = [
    (re.compile(r'dangerouslySetInnerHTML'), 'dangerouslySetInnerHTML'),
    (re.compile(r'\beval\s*\('), 'eval('),
    (re.compile(r'\.innerHTML\s*='), 'innerHTML ='),
    (re.compile(r'href\s*=\s*["\']?\s*javascript:', re.I), 'javascript:-URL'),
    (re.compile(r'new\s+Function\s*\('), 'new Function('),
]
xss_hits = []
for p in src_files:
    txt = open(p, encoding='utf-8', errors='ignore').read()
    for pat, label in XSS_PATTERNS:
        if pat.search(txt):
            xss_hits.append(f'{rel(p)}: {label}')

# ── 3. .env-Schutz ───────────────────────────────────────────
env_issues = []
gi_path = os.path.join(ROOT, '.gitignore')
gitignore = open(gi_path, encoding='utf-8').read() if os.path.exists(gi_path) else ''
if '.env' not in gitignore:
    env_issues.append('.env ist NICHT in .gitignore eingetragen')
# .env vorhanden? (ok lokal, aber Hinweis, dass sie nicht geteilt werden darf)
env_present = os.path.exists(os.path.join(ROOT, '.env'))

# ── 4. Seed-Koordinaten ──────────────────────────────────────
coord_hits = []
seed = os.path.join(SRC, 'seedData.js')
if os.path.exists(seed):
    txt = open(seed, encoding='utf-8', errors='ignore').read()
    for mm in re.finditer(r'latitude\s*:\s*(-?\d+(?:\.\d+)?)', txt):
        lat = float(mm.group(1))
        if not (-90 <= lat <= 90):
            coord_hits.append(f'seedData.js: latitude {lat} ausserhalb -90..90')
    for mm in re.finditer(r'longitude\s*:\s*(-?\d+(?:\.\d+)?)', txt):
        lng = float(mm.group(1))
        if not (-180 <= lng <= 180):
            coord_hits.append(f'seedData.js: longitude {lng} ausserhalb -180..180')

# ── 5. console.log Hinweis ───────────────────────────────────
console_count = 0
for p in src_files:
    console_count += len(re.findall(r'console\.log\s*\(', open(p, encoding='utf-8', errors='ignore').read()))

# ── Ausgabe ──────────────────────────────────────────────────
print('=' * 60)
print(' ARDOC Safety- / Security-Check')
print('=' * 60)
print(f' {len(src_files)} Quelldateien gescannt\n')

print('[1] Geheime Schluessel im Code')
if secret_hits:
    print(f'    FAIL  {len(secret_hits)} Treffer:')
    for h in secret_hits: print('       ' + h)
else:
    print('    OK   Keine service_role-/Secret-Keys gefunden (Publishable-Key ist erlaubt)')

print('\n[2] XSS- / Injection-Muster')
if xss_hits:
    print(f'    FAIL  {len(xss_hits)} Treffer:')
    for h in xss_hits: print('       ' + h)
else:
    print('    OK   Keine gefaehrlichen DOM-/eval-Muster gefunden')

print('\n[3] .env-Schutz')
if env_issues:
    for e in env_issues: print('    FAIL  ' + e)
else:
    print('    OK   .env ist in .gitignore' + ('  (lokale .env vorhanden – nicht teilen!)' if env_present else ''))

print('\n[4] Seed-Koordinaten-Plausibilitaet')
if coord_hits:
    print(f'    FAIL  {len(coord_hits)} ungueltige Werte:')
    for h in coord_hits: print('       ' + h)
else:
    print('    OK   Alle Seed-Koordinaten im gueltigen Bereich')

print(f'\n[i] console.log im Quellcode: {console_count} (nur Hinweis)')

critical = bool(secret_hits or xss_hits or coord_hits or env_issues)
print('\n' + '=' * 60)
print('  AUDIT BESTANDEN — keine kritischen Befunde' if not critical
      else '  AUDIT: kritische Befunde (siehe oben)')
print('=' * 60)
sys.exit(1 if critical else 0)
