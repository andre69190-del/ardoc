# ARDOC – Qualitäts-Checks

Eine Sammlung kleiner Prüf-Skripte, übernommen und auf ARDOC angepasst aus dem
Geschwister-Projekt **GeoQuest** (`../Geoquest/`). Sie brauchen keine zusätzlichen
Abhängigkeiten – nur Python 3, Node und Bash.

## Schnellstart

```bash
# Build-unabhängige Checks sofort ausführbar.
# Für Performance- und Smoke-Test vorher einmal bauen:
npm run build

# Alles auf einmal:
bash checks/run_all.sh
```

## Die einzelnen Checks

| Skript | Was es prüft | Braucht Build? |
|---|---|---|
| `safety_check.py` | Geheime Schlüssel im Code, XSS-/eval-Muster, `.env`-Schutz, Plausibilität der Seed-Koordinaten | nein |
| `contrast_check.py` | WCAG-Kontrast der zentralen Text-/Flächen-Farben (aus `tailwind.config.js`) | nein |
| `check_features.sh` | Vorhandensein der Kernfunktionen, Backend-/Sicherheits- und Roadmap-Features, PWA-Dateien | nein |
| `perf_check.py` | Größe der JS-/CSS-Bundles in `dist/` (warnt bei zu großen Chunks) | ja |
| `smoke_test.mjs` | Vollständigkeit des Builds: index.html, SW, Manifest, nicht-leere Bundles, eingebackene Supabase-Config | ja |

Jeder Check gibt `0` zurück, wenn er besteht, und `1` bei kritischen Befunden –
so lassen sie sich später auch in eine CI/GitHub-Action einhängen.

## Aktueller Stand (letzter Lauf)

- **Safety:** bestanden – keine Secrets, keine XSS-Muster, `.env` geschützt, Seed-Koordinaten gültig.
- **Kontrast:** 0 FAIL. Einige WARN bei Sekundärtext (`stein`) und Akzent (`terracotta`),
  die leicht unter AA 4.5:1 liegen – als Verbesserung vorgemerkt, nicht kritisch.
- **Features:** 17/17 vorhanden.
- **Performance:** 0 FAIL, 3 WARN (große Bundles `three.js` ~587 kB und Haupt-Bundle ~795 kB → Code-Splitting empfohlen).
- **Smoke-Test:** bestanden.

## Release-Checkliste (vor jedem Deploy)

Angelehnt an die GeoQuest-Greenlight-Checkliste:

1. `npm run build` läuft fehlerfrei durch.
2. `bash checks/run_all.sh` – keine FAIL (WARN bewerten).
3. Supabase-Migrationen eingespielt (`supabase-migration.sql`, `supabase-feedback-migration.sql`).
4. Login, Registrierung und Demo-Modus kurz manuell getestet.
5. Auf dem Handy getestet: Funderfassung, Offline (Flugmodus an → Fund anlegen → Flugmodus aus → synchronisiert?), Fehler-Formular.
6. `npx vercel --prod` deployen, danach Live-URL einmal öffnen.
