#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ARDOC — WCAG-Kontrast-Check
Liest die Farbpalette aus tailwind.config.js und prueft die zentralen
Text-auf-Flaeche-Kombinationen der App auf WCAG-Kontrast.
Schwellen: normaler Text >=4.5:1 (FAIL <3.0, WARN <4.5), Hinweistext >=3.0.
Exit 1 bei FAIL.   ->   python3 checks/contrast_check.py

(Uebernommen & angepasst aus dem GeoQuest-Projekt.)
"""
import re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = open(os.path.join(ROOT, 'tailwind.config.js'), encoding='utf-8').read()


def hex_to_rgb(h):
    h = h.strip().lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    if len(h) != 6:
        return None
    try:
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    except ValueError:
        return None


def _lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def luminance(rgb):
    r, g, b = (_lin(x) for x in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg, bg):
    l1, l2 = luminance(fg), luminance(bg)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def parse_colors(css):
    """Liest pro Farbname den DEFAULT-Hexwert. ARDOC-Farbbloecke beginnen jeweils
    mit  name: { DEFAULT: '#hex', ...  – darauf matchen wir direkt (so wird der
    aeussere colors:{}-Container korrekt uebersprungen)."""
    out = {'white': '#FFFFFF', 'black': '#000000'}
    for m in re.finditer(r"(\w+)\s*:\s*\{\s*DEFAULT\s*:\s*'(#[0-9A-Fa-f]{3,6})'", css):
        out[m.group(1)] = m.group(2)
    return out


C = parse_colors(CFG)

# (Vordergrund, Hintergrund, Label, Mindestkontrast)
PAIRS = [
    ('waldboden', 'kalkstein', 'Haupttext auf App-Hintergrund', 4.5),
    ('waldboden', 'white',     'Haupttext auf Karte',           4.5),
    ('stein',     'kalkstein', 'Sekundaertext auf Hintergrund', 4.5),
    ('stein',     'white',     'Sekundaertext auf Karte',       4.5),
    ('terracotta','white',     'Akzent/Links auf Karte',        4.5),
    ('terracotta','kalkstein', 'Akzent auf Hintergrund',        4.5),
    ('success',   'white',     'Erfolg-Text',                   4.5),
    ('info',      'white',     'Info-Text',                     4.5),
    ('white',     'terracotta','Weisser Text auf Buttons',      4.5),
    ('waldboden', 'bernstein', 'Offline-Banner (dunkler Text auf Amber)', 4.5),
    ('white',     'success',   'Weiss auf Erfolg',              4.5),
]
# Hinweis: Der Sync-Banner nutzt info-700 (#2A3941) mit weissem Text – sehr hoher
# Kontrast; hier nicht separat geprueft, da nur DEFAULT-Farben eingelesen werden.

fails, warns = [], []
print('=' * 60)
print(' ARDOC WCAG-Kontrast-Check')
print('=' * 60)
for fg, bg, label, minr in PAIRS:
    if fg not in C or bg not in C:
        print(f'  [SKIP] {label}: Farbe fehlt ({fg}/{bg})')
        continue
    r = ratio(hex_to_rgb(C[fg]), hex_to_rgb(C[bg]))
    tag = 'OK  '
    if r < 3.0:
        tag = 'FAIL'; fails.append((label, r))
    elif r < minr:
        tag = 'WARN'; warns.append((label, r))
    print(f'  [{tag}] {label:38} {r:4.2f}:1  ({C[fg]} auf {C[bg]})')

print(f"\n Ergebnis: {len(fails)} FAIL (<3.0) | {len(warns)} WARN (<Sollwert)")
if not fails and not warns:
    print(' Alle geprueften Paare bestehen WCAG AA.')
sys.exit(1 if fails else 0)
