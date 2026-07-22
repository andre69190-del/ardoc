# ARDOC – Projektdokumentation

**Archaeological Documentation** · Digitale Funddokumentation für archäologische Grabungen
Team Maßbots Walldorf · FIRST LEGO League 2025/26 – Saison UNEARTHED℠

Stand: 7. Juni 2026 · App-Version 1.0 · Live: https://ardoc-rho.vercel.app

---

## 1. Worum geht es

ARDOC ist eine Web-App (PWA), mit der archäologische Funde im Feld auf dem Handy
erfasst und anschließend im Labor am Rechner weiterbearbeitet werden können. Funde
werden mit Maßen, Material, Fotos, GPS-Standort und Interpretation dokumentiert,
über ein Grabungstagebuch ergänzt, ausgewertet (Statistiken, Vergleich, Karte) und
als PDF-Bericht oder Fundzettel mit QR-Codes exportiert.

Die App funktioniert in zwei Betriebsarten: einem **Demo-Modus** ohne Anmeldung
(alle Daten bleiben lokal auf dem Gerät) und einem **Konto-Modus** mit Anmeldung,
bei dem Daten und Fotos über die Cloud synchronisiert werden.

## 2. Technologie-Stack

| Bereich | Technologie |
|---|---|
| Frontend | React 18, Vite 6, React Router 6 |
| Styling | Tailwind CSS 3, Framer Motion (Animationen) |
| Lokale Daten | Dexie.js (IndexedDB im Browser) |
| Backend / Cloud | Supabase (Auth, Postgres-Datenbank, Storage) |
| Karten | Leaflet / React-Leaflet |
| Diagramme | Recharts |
| PDF-Export | jsPDF |
| 3D / VR-Demo | Three.js |
| QR-Codes | qrcode / qrcode.react |
| PWA | manifest.json + Service Worker (Offline-fähige App-Hülle) |
| Hosting | Vercel |

Insgesamt 16 produktive Abhängigkeiten und 6 Entwicklungs-Abhängigkeiten.

## 3. Architektur & Datenfluss

Der Quellcode liegt unter `src/` und ist nach Funktionsbereichen gegliedert:

- `src/pages/` – die Seiten (Dashboard, Funde, Erfassen, Tagebuch, Vergleich,
  Statistiken, Export, Features, KI & Zukunft, Einstellungen, Funddetail)
- `src/components/` – wiederverwendbare Bausteine, gruppiert nach Bereich
  (`finds/`, `diary/`, `export/`, `future/`, `landing/`, `layout/`, `settings/`,
  `shared/`, `onboarding/`)
- `src/context/` – globaler Zustand: `AuthContext` (Anmeldung/Demo),
  `ModeContext` (Feld/Labor), `ToastContext` (Hinweismeldungen)
- `src/lib/` – `supabase.js` (Client), `syncService.js` (Cloud-Abgleich),
  `storageService.js` (Foto-Speicher)
- `src/utils/` – `constants.js` (u. a. kontrollierte Vokabulare nach LAD-BW),
  `export.js`, `imageCompression.js`, `inventory.js`
- `src/db.js` – lokale IndexedDB-Definition (Tabellen `finds`, `diaryEntries`)

**Datenfluss:** Alle Eingaben landen zunächst lokal in IndexedDB (Dexie). Das macht
die App schnell und offline-tauglich. Im Konto-Modus überträgt `syncService` die
Daten zusätzlich nach Supabase und lädt sie auf anderen Geräten wieder. Im
Demo-Modus bleibt alles ausschließlich lokal.

## 4. Datenmodell

**Lokal (IndexedDB):** `finds` (Funde) und `diaryEntries` (Tagebuch).

**Cloud (Supabase / Postgres):**

- `finds` – Funde mit `user_id`, Inventarnummer, Grabung, Fundtyp, Material, Maßen,
  GPS, Interpretation, Fotos (als JSON) u. a.
- `diary_entries` – Tagebucheinträge mit `user_id`, Datum, Wetter, Team, Tätigkeiten
- `feedback` – Fehler-/Feedback-Meldungen aus der App (Kategorie, Text, optionale
  E-Mail, Zeitstempel)
- Storage-Bucket `find-photos` – die Fund-Fotos

Alle Tabellen sind durch **Row-Level-Security (RLS)** geschützt: Jeder Nutzer kann
ausschließlich seine eigenen Datensätze sehen und ändern. Feedback darf jeder
einreichen, aber niemand über die App auslesen.

## 5. Betriebsarten & Modi

- **Demo vs. Konto:** Demo ohne Anmeldung (rein lokal) oder Anmeldung mit
  E-Mail/Passwort (Cloud-Sync).
- **Feld vs. Labor:** Wird automatisch am Gerät erkannt (Handy = Feld-Modus mit
  großen Touch-Buttons und unterer Navigation; Desktop = Labor-Modus mit Seitenleiste).
  Manuell umschaltbar in den Einstellungen.
- **Profi vs. Hobby:** Im Profi-Modus stehen kontrollierte Vokabulare (Thesauri) nach
  LAD-BW-Richtlinien zur Verfügung (Fundgattungen, Epochen, Befundtypen); im
  Hobby-Modus sind Freitext und vereinfachte Felder erlaubt.

## 6. Backend-Einrichtung (Supabase)

Das aktuelle Supabase-Projekt: `xejodvmawbghqwkkhziu`. Die Schemata werden über zwei
idempotente SQL-Dateien im Projektordner eingespielt (SQL-Editor → New query → Run):

- `supabase-migration.sql` – Tabellen `finds`, `diary_entries`, RLS, Foto-Bucket
- `supabase-feedback-migration.sql` – Tabelle `feedback` samt RLS

Zugangsdaten stehen in der lokalen `.env` (siehe `.env.example`) und sind als
öffentlicher Fallback auch in `src/lib/supabase.js` hinterlegt, damit das Deployment
ohne zusätzliche Konfiguration funktioniert.

## 7. Lokal entwickeln

```
npm install
npm run dev      # Entwicklungsserver auf http://localhost:5173
npm run build    # Produktions-Build nach dist/
npm run preview  # Build lokal testen
```

Voraussetzung: Node.js (getestet mit v22/v24). Eine `.env` mit
`VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY` ist für die lokale Entwicklung
empfohlen, aber dank Fallback nicht zwingend.

## 8. Deployment

Gehostet auf **Vercel** (Projekt `ardoc`, Team „andre69190's projects").
Konfiguration in `vercel.json` (Build-Befehl, Ausgabe `dist/`, SPA-Routing).

Neue Version veröffentlichen:

```
npx vercel --prod
```

Öffentliche Adresse: **https://ardoc-rho.vercel.app** – ohne Anmeldung von jedem
Handy aufrufbar und über „Zum Startbildschirm hinzufügen" als App installierbar (PWA).

## 9. Entwicklungsverlauf (Wartung 2026)

Nachdem das Projekt aus der letzten Saison eine Weile geruht hatte, wurden im Juni 2026
folgende Arbeiten durchgeführt:

1. **Reaktivierung:** Das ursprüngliche Supabase-Backend war gelöscht (Subdomain nicht
   mehr auflösbar). Ein neues Supabase-Projekt wurde angebunden, Schema neu eingespielt.
2. **Konfiguration sauberer gemacht:** Zugangsdaten aus dem Code in eine `.env`
   ausgelagert (`.env.example`, `.gitignore` ergänzt), öffentlicher Fallback im Client.
3. **Migrationsfehler behoben:** Die `DROP POLICY`-Reihenfolge in der Haupt-Migration
   schlug auf einer frischen Datenbank fehl und wurde korrigiert.
4. **Öffentliches Deployment:** Erstveröffentlichung auf Vercel inkl. `vercel.json`.
5. **Funktions-Erläuterung:** Abschnitt „So funktioniert ARDOC" (4-Schritte-Anleitung)
   auf der Features-Seite ergänzt (`HowItWorks.jsx`).
6. **Fehler-/Feedback-Funktion:** In-App-Formular (`FeedbackForm.jsx`) eingebaut, das
   in Supabase (`feedback`) speichert – erreichbar auf „KI & Zukunft" und in den
   Einstellungen (damit auch am Handy verfügbar).
7. **Roadmap erreichbar gemacht:** Link von der Features-Seite zur „KI & Zukunft"-Seite,
   da diese in der mobilen Navigation sonst nicht erreichbar ist.

## 10. Roadmap (Stand: 3 von 11 umgesetzt)

**Umgesetzt:** Cloud-Sync & Geräteübergreifend · Nutzerspezifische Daten (RLS) ·
Kontrollierte Vokabulare (Thesauri, LAD-BW).

**Geplant:** Offline-Modus · Benutzerrollen (Admin/Bearbeiter/Betrachter) ·
Datenschutz & DSGVO · Self-Hosting-Option · Gruppen & Teamarbeit ·
VR-Gruppenanalysen & Sitzungen · Erweiterte (KI-)Statistiken ·
Öffentliche Fundkataloge (DANTE/nfdi4objects).

Die vollständige Roadmap mit Beschreibungen ist in der App unter „KI & Zukunft"
sichtbar und in `src/components/future/FutureFeatures.jsx` gepflegt.

## 11. Bekannte Punkte & Wartung

Eine ausführliche Bewertung steht im begleitenden Dokument **ARDOC_Audit.md**.
Kurz zusammengefasst: Build und Deployment laufen sauber; offene Punkte betreffen vor
allem eine veraltete Transitiv-Abhängigkeit (dompurify via jsPDF), die E-Mail-Bestätigung
bei der Registrierung sowie organisatorische DSGVO-Themen für einen produktiven Einsatz.
