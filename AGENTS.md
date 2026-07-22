# ARDOC – KI-/Entwickler-Referenz (AGENTS.md)

> Dieses Dokument ist die **zentrale Wissensbasis** für KI-Assistenten und Entwickler:innen,
> die an ARDOC arbeiten. Ziel: nicht jedes Mal alles neu im Code nachschlagen müssen.
> **Bei Änderungen an Architektur/Konventionen dieses Dokument mitpflegen.**
> Stand: gepflegt fortlaufend · Sprache: Deutsch (Code-Kommentare ebenfalls).

---

## 1. Was ist ARDOC?

ARDOC ist eine **archäologische Felddokumentations-PWA** (Progressive Web App):
Funde und Befunde erfassen, einmessen, fotografieren, stratigrafisch verknüpfen
(Harris-Matrix), Begehungen/Survey dokumentieren, exportieren (CSV, GeoJSON,
Shapefile, ADeX, CIDOC/FAIR) und optional in der Cloud synchronisieren.
**Offline-first**, läuft auf Handy (Feld) und Laptop (Labor). Team „Maßbots", FLL 2025/26.

Anspruch: **nicht „eine" App, sondern die beste** – fachlich korrekt, normkonform
(LAD-BW, Getty AAT/PeriodO, ADeX, CIDOC-CRM), barrierearm (WCAG AA), gut dokumentiert.

---

## 2. Tech-Stack

- **React 18** + **Vite 6**, Routing via **react-router-dom v6**
- **Tailwind** mit eigener semantischer Palette (siehe §7), **Framer Motion** (Animation)
- **Dexie.js** (IndexedDB) als lokale DB, **Supabase** (Postgres) für Cloud-Sync/Katalog
- **vite-plugin-pwa** (Service Worker, Installierbarkeit)
- Karten: **Leaflet** / react-leaflet · Diagramme: **recharts** · 3D: **three** (r128, lazy)
- Foto/Scan: **exifr** (EXIF), **jsqr**/**qrcode** (QR), **tesseract.js** (OCR)
- Geo-Umrechnung: **proj4** (UTM/Gauß-Krüger → WGS84)
- Tests: **vitest** (Unit), **@playwright/test** (E2E)

---

## 3. Verzeichnis-/Routen-Überblick

`src/pages/*` = dünne Route-Wrapper → `src/components/<bereich>/*` = eigentliche UI.
`src/lib/*` = Logik/Services (kein JSX). `src/utils/*` = Hilfen/Konstanten. `src/i18n/*` = Sprache.

Wichtige Routen (in `src/App.jsx`):
`/` Dashboard · `funde` Liste · `funde/:id` Detail · `erfassen` Funderfassung ·
`scannen` QR · `tagebuch` · `stratigraphie` (Harris) · `survey` (Begehung) ·
`plan` (georef. Pläne) · `vergleich` · `statistiken` · `export` · `features` ·
`gruppen` · `vorschlaege` (Review-Inbox) · `feedback` · `settings`.
Öffentlich/ohne Login: `/katalog` (öffentlicher Fundkatalog), `/datenschutz`.

`src/lib/`-Services (Auswahl): `syncService` (Cloud-Sync), `catalogService`
(öffentl. Katalog), `stratigraphyService`, `surveyService`, `projection`
(Koordinaten-Umrechnung), `csvImport`, `adexExport`/`geoExport`/`shapefileExport`/
`exportStandards`/`registersExport` (Exporte), `aiAssistant`/`cloudAi` (KI),
`theme`, `installPrompt`, `auditService` (Änderungs-Historie), `licenseService`.

---

## 4. Datenmodell (Dexie) – `src/db.js`

Aktuell **v4**. Stores:
- `finds: '++id, inventoryNumber, siteName, findType, material, findDate, finder, status, createdAt'`
- `diaryEntries: '++id, date, createdAt'`
- `syncQueue: '++id, op, createdAt'`
- `contexts: 'id, number, type, groupId, createdAt'`
- `contextRelations: 'id, upperId, lowerId'`
- `surveyUnits: 'id, number, date, createdAt'`

**Wichtig: Dexie ist schemalos für nicht-indizierte Felder.** Neue Felder am Fund
(z. B. `coordMethod`, `gpsAccuracy`, `coordCrs`, `joins`, `munsell`, `custom{}`)
brauchen **keine** Migration – einfach speichern. Eine neue **Version nur** anlegen,
wenn ein **neuer Store** oder **neuer Index** nötig ist.

`find.custom` = frei definierbare Zusatzfelder (Settings → Benutzerdefinierte Felder).
`find.photos` = Array (Foto-Blobs/DataURLs).

---

## 5. Cloud-Sync & öffentlicher Katalog (Supabase)

- Mapping in `src/lib/syncService.js`: `findToSupabase()` / `findFromSupabase()`
  + Liste `EXPECTED_FIND_COLUMNS`. `pullFromSupabase` nutzt `.select('*')`.
- **Neues Fund-Feld, das gesynct werden soll** → an 3 Stellen ergänzen:
  1. `findToSupabase` (camelCase → snake_case),
  2. `findFromSupabase` (zurück),
  3. Spalte im SQL (`supabase-finds-columns.sql`) + in Supabase ausführen.
- Öffentlicher Katalog (`catalogService.js`): liest **nur** `is_public = true`
  (RLS-Policy „public read published finds", auch ohne Login). Ein Fund erscheint
  dort erst, wenn im Fundformular **„Im öffentlichen Fundkatalog veröffentlichen"**
  aktiviert ist (`isPublic` → `is_public`) **und** synchronisiert wurde. Fotos werden
  im Katalog bewusst nicht gezeigt.
- **Supabase Free-Tier pausiert nach 7 Tagen DB-Inaktivität** → Keepalive:
  `api/keepalive.js` + `vercel.json` Cron `0 6 * * *` (alternativ GitHub-Action
  `.github/workflows/supabase-keepalive.yml`). Nutzt `VITE_SUPABASE_URL` /
  `VITE_SUPABASE_ANON_KEY`.

---

## 6. i18n – `src/i18n/i18n.jsx` ⚠️ KRITISCH

- Eigene Lösung. **`dict.de` und `dict.en` MÜSSEN symmetrisch sein** (jeder Key in
  beiden Blöcken). Funktionen: `t()` = UI-Texte, `tv()` = Vokabular (Fundtypen,
  Material …), `ti()` = standalone.
- Provider/Exports stehen am **ENDE** der Datei.
- **Symmetrie prüfen:** jeder Key muss **2×** vorkommen (1× DE, 1× EN). Schnelltest:
  ```
  grep -o "'set\.surveyCrs':" src/i18n/i18n.jsx | wc -l   # erwartet 2
  ```
- Vokabular zusätzlich in `src/i18n/vocab.js`.

---

## 7. Design-Tokens / Farben (Tailwind)

Semantische Palette (keine Roh-Hex im JSX): `terracotta` (Primär/Akzent), `sand`
(Flächen), `waldboden` (dunkle Schrift/Headlines), `stein` (Sekundärtext), `kalkstein`,
`bernstein` (Marker „eigen"), `success`, `error`, `info`.
**Dark Mode**: `src/lib/theme.js` (`initTheme/applyTheme/setTheme`, localStorage
`ardoc-theme`) togglet die Klasse `dark` an `<html>`; Overrides additiv in
`src/index.css` unter `.dark`. Hinweis: terracotta/info auf dunklen Karten liegen
am AA-Kontrastlimit (~4:1) – bei Änderungen prüfen.

---

## 8. Mess-Methoden & Koordinaten ⭐ (oft gefragt)

Feld am Fund: `coordMethod`, `coordCrs`, `latitude/longitude` (immer **WGS84**,
primär für die Karte), `gpsAccuracy`. Standard-Methode vorbelegbar in Settings →
Standardwerte (localStorage `ardoc-default-coordmethod`); **QuickCapture** (Feld-Modus)
und **FindForm** (Labor-Modus) müssen die Vorbelegung beide anwenden.

Methoden: `phone-gps` (3–10 m), `rtk-gnss` (1 cm–<1 m, Web-Serial/NMEA, Live-Vermessung),
`total-station` (Tachymeter, mm–cm), `local-grid` (lokales Raster, kein Weltbezug),
`photo-exif`, `manual`.

**Tachymeter-Import (Weg A)** – `src/lib/csvImport.js` → `importSurveyPoints(file, crs)`:
erkennt Punktnummer (pn), lat/lng **und** Rechts-/Hochwert (e/n) + Höhe (z); legt Funde
vom Typ „Vermessungspunkt" an. **Neu:** bei projiziertem CRS werden e/n via
`src/lib/projection.js` `toWgs84()` (proj4) automatisch nach WGS84 umgerechnet, damit
der Punkt auf der Karte erscheint. CRS-Auswahl steht in Settings → Daten direkt über
dem Import-Button. Unterstützt: EPSG:25832/25833 (ETRS89 UTM 32/33N), 31467/31468 (GK 3/4).
- **Bekannte Grenze:** `local-grid` wird nicht auto-reprojiziert (kein geodät. Bezug);
  Verortung dort über Pläne/Passpunkte. Manuelle Tachymeter-Eingabe (Weg B) nutzt die
  lat/lng-Felder + CRS-Auswahl (keine e/n-Eingabefelder im Formular).

---

## 9. Kontrollierte Vokabulare & eigene Listenwerte

Standardlisten in `src/utils/constants.js` (FIND_TYPES, FIND_CATEGORIES, MATERIALS,
CONDITIONS, CONTEXT_TYPES …). Projektbezogene Erweiterung: `src/utils/customLists.js`
(localStorage `ardoc-custom-lists`) + UI `CustomListsSection.jsx`.
**Norm-Grundsatz:** nur projektspezifische Kategorien erweiterbar (findType,
findCategory, material, contextType, condition, sampleType, datingMethod). **Nicht**
erweiterbar (an Norm/Technik gebunden): Epochen, CRS, Mess-Methode, Status. Eigene Werte
werden überall als **„(eigen)"** markiert und optional einem Standardbegriff zugeordnet
(`skos:closeMatch`). `mergedList(category, standard)` liefert Standard + eigene Werte.

---

## 10. Stratigraphie / Harris-Matrix

`src/components/stratigraphy/HarrisMatrix.jsx` + `src/lib/stratigraphyService.js`.
Algorithmen: union-find (same-as), Longest-Path-Leveling, transitive Reduktion,
DFS-Zyklenerkennung; Render als SVG, Export PNG/SVG/CSV/JSON. Relationstypen
(`kind`), Unsicherheit (`uncertain`), Phase/Periode/TPQ/TAQ. Warnbanner bei Zyklen
und „schwebenden" Kontexten. Bewusst out-of-scope: Bayes'sche Modellierung,
Crossing-Minimization-Layout, Drag-Editing.

---

## 11. Modi (Feld/Labor)

`useMode().isField` (Hook). Funderfassung rendert **QuickCapture** (Feld, schlank) vs.
**FindForm** (Labor, vollständig). Steuerung: Settings → Anzeige-Modus (auto/Feld/Labor).
Wichtig: Funktionen, die in beiden gebraucht werden (z. B. coordMethod-Vorbelegung,
GPS-Genauigkeit), in **beiden** Komponenten umsetzen.

---

## 12. KI-Funktionen

- **On-Device**: Foto-Fundvorschlag/Keramik-Klassifikation, OCR (Tesseract),
  regelbasierter Datierungsvorschlag, Chrome Built-in AI (Grabungsbericht).
- **Cloud (opt-in)**: `src/lib/cloudAi.js` ruft eine Supabase-Edge-Function (Gemini-Proxy);
  per Schalter in Settings aktivierbar. Standardmäßig **aus** (Datenschutz).
- KI-Nutzung ist in der Doku ausführlich beschrieben (Transparenz/Paradata).

**KI-Vorschläge (prüfpflichtig, nie Auto-Übernahme)** – Prinzip: Ergebnis anzeigen,
Mensch prüft und übernimmt. Komponente `components/finds/FindAiSuggestions.jsx`
(in FindDetail eingebunden) bündelt:
- `lib/plausibility.js` `checkFind(find, lang)` – Regel-Check (fehlende/widersprüchliche
  Felder, Material↔Epoche-Chronologie). Reine Hinweise.
- `lib/comparandaService.js` `buildComparandaLinks(find)` – Such-Links zu PAS/Europeana/
  Arachne/ARIADNE/Wikidata; `suggestComparandaTerms` (optional Cloud-KI). ARDOC ruft
  KEINE Treffer automatisch ab; geprüfte Parallelen werden manuell in `find.parallels`
  (Array `{url,note,addedAt}`) gespeichert.
- `lib/munsell.js` `suggestMunsellFromImage(dataUrl)` – Canvas-Farbmittel → nächster
  `MUNSELL_SOILS`-Chip. Button im FindForm neben dem Munsell-Feld.
- `lib/contextDating.js` `suggestContextDating(finds, lang)` – TPQ/Span aus
  `EPOCH_RANGES`; UI `components/stratigraphy/ContextDatingSuggestion.jsx` in der
  Stratigraphie-Seite, „Übernehmen" schreibt tpq/taq in den Befund.
- i18n-Namespace `ai.*` (Achtung: `ai.title` ist vom Berichtsassistenten belegt →
  Panel nutzt `aisug.title`). Tests: `src/test/aisuggest.test.js`.

---

## 13. Build, Deploy, Env

- Dev: `npm run dev` · Build: `npm run build` · Test: `npm test` (vitest) · E2E: `npm run e2e`
- **Deploy (öffentlich):** `npm run build` → `npx vercel --prod`. Der/die Nutzer:in muss
  dies selbst ausführen; der hier gebaute Stand ist erst nach Deploy live.
- **Env-Variablen** (Vercel + lokal `.env`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
  Edge-Function-Secrets in Supabase: `FEEDBACK_TO` (= massbots.walldorf@gmail.com),
  ggf. Resend-/Gemini-Keys.
- Nach neuen Fund-Spalten: `supabase-finds-columns.sql` in Supabase ausführen.
- **Neue npm-Abhängigkeit** (z. B. proj4) → nach `git pull` `npm install` nötig.

---

## 14. Tests

- Vitest: `vite.config` `test.include: ['src/**/*.test.{js,jsx}']`, `exclude: ['e2e/**']`.
- In jsdom **kein** `blob.arrayBuffer()` → ZIP via `JSZip.loadAsync(blob)` prüfen.
- Datei-Inhalte in Tests: `readFileSync(path.resolve(process.cwd(), 'src/...'))`
  statt `import.meta.url`/`fileURLToPath`.
- Vor Release: `npm test` grün + echter `npm run build`.

---

## 15. ⚠️ Bekannte Fallstricke (für KI besonders wichtig)

- **Mount-/Staleness-Falle:** bash/esbuild/node/`wc` lesen manchmal eine **veraltete/
  abgeschnittene** Kopie gerade editierter Dateien → falsche „Unexpected end of file" /
  „Unterminated string literal". **Das Read-Tool ist maßgeblich**; Edit validiert den
  Treffer. Bei solchen Fehlern: Dateiende per Read prüfen, ggf. 1–2 s warten und erneut.
- **i18n-Symmetrie** immer mit 2×-Zählung verifizieren (siehe §6).
- Leaflet-Karten: Wrapper braucht `isolate z-0` (sonst z-index-Leak über BottomNav);
  bei grauen Kacheln `invalidateSize()` nach Mount/Resize.
- Keine `localStorage`-Nutzung in Artifacts (nur in der App selbst ok).

---

## 16. Dokumentation (Word + PDF)

Quellen in `Dokumentation/*.docx`, herunterladbare PDFs in `public/docs/*.pdf`
(in der App über die Doku-Sektion). Vorhanden u. a.: Anleitung Archäologen,
Funktionshandbuch, Handouts (Archäologen/Hochschulen), IT-Doku, interne Doku,
Kinder-Doku, Wettbewerbsvergleich, Dokumentationsübersicht.

**Doku erweitern (Muster):** Python-Skripte im Output-Ordner (`append_*.py`) öffnen die
.docx als ZIP, fügen XML-Absätze **vor** dem letzten `<w:sectPr` ein (Sentinel-Text gegen
Doppelung), packen neu. PDF-Regen: `soffice --headless --convert-to pdf --outdir /tmp
<datei>.docx` → nach `public/docs/` kopieren. **Bei neuen Funktionen Doku + PDF mit
aktualisieren.**

---

## 17. Offene Punkte / Backlog

- Dark-Mode-Akzentkontrast (terracotta/info auf dunklen Karten) auf AA ≥ 4.5:1 anheben.
- Cloud-Sync für eigene Listenwerte (derzeit nur lokal/Gerät).
- Manuelle Tachymeter-Eingabe mit echten e/n-Feldern + Reprojektion im Formular
  (heute nur via Import auto-reprojiziert).
- Harris: optional Bayes/Layout-Optimierung/Drag-Editing.
