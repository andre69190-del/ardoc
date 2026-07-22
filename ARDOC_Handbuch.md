# ARDOC – Handbuch & Dokumentation

**Archaeological Documentation** – die digitale Funddokumentation für archäologische Grabungen
Team Maßbots Walldorf · FIRST LEGO League 2025/26 – Saison UNEARTHED℠
Stand: 7. Juni 2026 · Version 1.0 · Live: https://ardoc-rho.vercel.app

---

## Inhalt

1. Über ARDOC
2. Für wen ist ARDOC?
3. Erste Schritte
4. Die drei Betriebsarten
5. Funktionen im Detail
6. Datenschutz & DSGVO
7. Technik & Architektur
8. Backend, Deployment & Self-Hosting
9. Qualitätssicherung (Checks)
10. Entwicklungsverlauf
11. Roadmap (Stand 9 von 11)
12. Wartung & Weiterentwicklung
13. Begleitende Dateien

---

## 1. Über ARDOC

ARDOC ist eine Web-App (PWA), mit der archäologische Funde direkt im Feld auf dem
Handy erfasst und anschließend im Labor am Rechner weiterbearbeitet werden. Ein Fund
wird mit allen wichtigen Angaben dokumentiert – Typ, Material, Maße, Fotos,
GPS-Standort und Interpretation – und über ein Grabungstagebuch in den Tagesablauf
eingebettet. Anschließend lassen sich die Daten auswerten (Statistiken, Vergleich,
Karte) und als PDF-Bericht oder Fundzettel mit QR-Codes exportieren.

ARDOC entstand für die FIRST LEGO League Saison **UNEARTHED** (Archäologie) und
verbindet das Forschungsthema mit einem echten, benutzbaren digitalen Werkzeug.

## 2. Für wen ist ARDOC?

ARDOC richtet sich an zwei Nutzergruppen, zwischen denen man in den Einstellungen
umschalten kann:

- **Hobby / Anfänger:innen:** Freitext erlaubt, einfache Kategorien, weniger Pflichtfelder.
  Ideal für Schulgrabungen, Sondengänger:innen oder den Einstieg.
- **Profi / Wissenschaftlich:** Kontrollierte Vokabulare (Thesauri) nach den Richtlinien
  des Landesamts für Denkmalpflege Baden-Württemberg (LAD-BW) – standardisierte Begriffe
  für Fundgattungen, Epochen, Materialien und Befundtypen. Das verhindert Tippfehler und
  hält die Daten konsistent und vergleichbar.

## 3. Erste Schritte

ARDOC ist eine Web-App – es ist **keine Installation aus einem App-Store nötig**.

1. Im Browser **https://ardoc-rho.vercel.app** öffnen.
2. Über das Browser-Menü **„Zum Startbildschirm hinzufügen"** lässt sich ARDOC wie eine
   echte App installieren (eigenes Icon, Vollbild, funktioniert auch offline).
3. Auf der Startseite eine der drei Optionen wählen:
   - **Demo starten** – sofort ausprobieren, ganz ohne Anmeldung. Alle Daten bleiben
     nur auf dem Gerät.
   - **Registrieren** – mit E-Mail und Passwort ein Konto anlegen. Daten werden in der
     Cloud gespeichert und über mehrere Geräte synchronisiert.
   - **Anmelden** – mit bestehendem Konto fortfahren.

## 4. Die drei Betriebsarten

ARDOC passt sich automatisch an Situation und Gerät an. Es gibt drei voneinander
unabhängige „Achsen":

- **Demo ↔ Konto:** Demo speichert alles nur lokal (kein Server). Mit Konto werden
  Daten und Fotos verschlüsselt über die Cloud synchronisiert.
- **Feld ↔ Labor:** Wird automatisch am Gerät erkannt. Im **Feld-Modus** (Handy) stehen
  große Touch-Buttons, schnelle Erfassung und eine untere Navigationsleiste im Fokus. Im
  **Labor-Modus** (Desktop) gibt es eine Seitenleiste, Rasteransichten und detaillierte
  Formulare. Manuell umschaltbar in den Einstellungen.
- **Hobby ↔ Profi:** siehe Abschnitt 2.

## 5. Funktionen im Detail

### Funderfassung
Über „Erfassen" wird ein neuer Fund angelegt: Inventarnummer (automatisch
vorgeschlagen), Grabungsname, Befund/Schicht, Fundtyp, Material, Maße, Gewicht,
GPS-Koordinaten, Farbe, Oberfläche, Interpretation und Notizen. Per Sprache lassen
sich Notizen diktieren (praktisch mit schmutzigen Händen im Feld). Fotos können direkt
mit der Kamera aufgenommen werden, mehrere Ansichten pro Fund sind möglich. Enthält ein
hochgeladenes Foto **GPS-Metadaten (EXIF)**, übernimmt ARDOC die Koordinaten automatisch.

Zusätzlich lässt sich die **Fundlage vertikal einmessen** (Höhe über Normalnull in
Metern, Tiefe in cm), eine **Stückzahl** für Mengenfunde angeben (z. B. „52
Wandscherben") und die **Datierung** mit Methode (typologisch, stratigraphisch, ¹⁴C …)
und Sicherheitsgrad (gesichert, wahrscheinlich, vermutet) festhalten. Mit Konto kommen
zwei Felder hinzu:
**Gruppe** (Fund privat lassen oder einer Gruppe zuordnen) und **„Im öffentlichen
Katalog veröffentlichen"**.

### Fundübersicht & Suche
Alle Funde durchsuchen, filtern (Typ, Status, Grabung) und sortieren – als Liste oder
Raster.

### Kartenansicht
Funde mit GPS-Koordinaten werden auf einer interaktiven Karte verortet.

### Grabungstagebuch
Tägliche Einträge mit Wetter, Team, Arbeitsbereich, Tätigkeiten, Problemen und Stimmung
– das große Bild rund um die einzelnen Funde.

### Stratigraphie & Harris-Matrix
Unter „Stratigraphie" werden **Befunde** (Schichten, Gruben, Mauern …) als eigene
Objekte erfasst und ihre **stratigraphische Abfolge** festgehalten: „Befund A liegt
über Befund B" bedeutet, A ist später entstanden. Aus diesen Beziehungen erzeugt ARDOC
automatisch eine **Harris-Matrix** – das Standard-Diagramm der Archäologie zur
Darstellung der zeitlichen Abfolge. Befunde und Beziehungen werden lokal gespeichert
(offline nutzbar) und mit Konto in der Cloud bzw. Gruppe synchronisiert.

### Fundvergleich
Bis zu vier Funde nebeneinander vergleichen (Maße, Material, Erhaltung).

### Statistiken
Verteilungen nach Fundtyp, Material, Erhaltung und Status als interaktive Diagramme.

### Export
Professionelle **PDF-Fundberichte** mit Deckblatt, Datenfeldern, Fotos und QR-Codes;
**Fundzettel** (8 pro A4-Seite) im Visitenkartenformat mit scanbaren QR-Codes.

### QR-Scanner
Unter „QR scannen" lässt sich der QR-Code eines gedruckten Fundzettels mit der Kamera
einlesen – ARDOC öffnet automatisch den passenden Fund (der QR-Code enthält die
Inventarnummer). Das schließt den Kreislauf zwischen gedrucktem Zettel und digitalem
Datensatz.

### Gruppen & Teamarbeit
Unter „Gruppen & Team" lassen sich Gruppen anlegen und über einen **Einladungscode**
teilen. Mitglieder treten per Code bei. Jedes Mitglied hat eine **Rolle**:
- **Admin** – voller Zugriff, verwaltet Mitglieder und Rollen,
- **Bearbeiter** – darf Gruppen-Funde anlegen und bearbeiten,
- **Betrachter** – darf nur lesen.

Funde, die einer Gruppe zugeordnet sind, sehen alle Mitglieder (je nach Rolle). Die
Rechte werden serverseitig durch Row-Level-Security erzwungen – niemand sieht oder
ändert etwas, wofür er keine Berechtigung hat.

### Öffentlicher Fundkatalog
Veröffentlichte Funde erscheinen im öffentlichen Katalog unter **/katalog** – ohne
Login erreichbar, ideal zum Teilen per Link mit Forschung und Öffentlichkeit. Es werden
nur Metadaten gezeigt (keine Fotos). Der Katalog bietet eine Suche und einen
**JSON-Export** in einem standardnahen Format (angelehnt an DANTE/nfdi4objects).

### Offline-Modus
ARDOC funktioniert **vollständig ohne Internet**: Die App lädt aus dem Cache, neue
Funde werden lokal gespeichert. Wird man offline erfasst, merkt sich die App alle
Änderungen in einer Warteschlange und überträgt sie automatisch, sobald wieder eine
Verbindung besteht. Ein Hinweis oben zeigt „Offline" bzw. „Synchronisiere…". Wichtig
bei schlechter Netzabdeckung an Grabungsstätten.

### Fehler melden & Feedback
Über die Einstellungen oder die Seite „KI & Zukunft" kann jeder direkt in der App einen
Fehler oder eine Idee melden (Kategorie + Beschreibung). Die Meldung landet sicher in
der Datenbank.

### Einstellungen & Datenschutz
Modus-Umschaltung, Standardwerte für neue Funde, Demo-Daten laden/löschen,
**Backup/Restore** (Daten als JSON exportieren und wieder importieren), **Daten
exportieren** und **Konto löschen** (siehe Abschnitt 6).

## 6. Datenschutz & DSGVO

- **Demo-Modus:** Alle Daten bleiben ausschließlich lokal im Browser – es wird nichts
  übertragen.
- **Mit Konto:** Es werden E-Mail-Adresse und die erfassten Grabungsdaten verarbeitet.
  Die Speicherung erfolgt bei Supabase auf **Servern in der EU**. Zugriff ist durch
  Row-Level-Security streng pro Nutzer bzw. Gruppe begrenzt.
- **Rechte:** In den Einstellungen kann man jederzeit **alle eigenen Daten als Datei
  exportieren** (Recht auf Datenübertragbarkeit) und das **Konto samt aller Daten
  unwiderruflich löschen** (Recht auf Löschung). Eine Datenschutz-/Impressum-Seite ist
  unter **/datenschutz** öffentlich erreichbar (Vorlage – die Kontaktangaben sind noch
  einzutragen).

## 7. Technik & Architektur

ARDOC ist eine moderne Single-Page-Web-App. Eingesetzt werden:

| Bereich | Technologie |
|---|---|
| Oberfläche | React 18, Vite 6, React Router 6, Tailwind CSS, Framer Motion |
| Lokale Daten | Dexie.js (IndexedDB im Browser) |
| Backend/Cloud | Supabase (Auth, Postgres-Datenbank, Datei-Storage) |
| Karten / Diagramme / PDF / 3D | Leaflet, Recharts, jsPDF, Three.js |
| App-Charakter | PWA (Manifest + Service Worker, offline-fähig) |
| Hosting | Vercel |

**Datenfluss:** Jede Eingabe landet zuerst lokal in IndexedDB – das macht die App
schnell und offline-tauglich. Mit Konto überträgt der Sync-Dienst die Daten zusätzlich
nach Supabase und lädt sie auf anderen Geräten (und für Gruppenmitglieder) wieder.

**Datenmodell (Cloud):** `finds` (Funde, mit optionaler `group_id` und `is_public`),
`diary_entries` (Tagebuch), `groups` + `group_members` (Gruppen & Rollen), `feedback`
(Meldungen), Storage-Bucket `find-photos` (Fotos). Alle Tabellen sind durch
Row-Level-Security abgesichert.

**Code-Splitting:** Schwere Bibliotheken (Three.js, Diagramme, PDF) werden erst beim
Öffnen der jeweiligen Seite nachgeladen. Die Initial-Last beträgt nur ~1 MB.

## 8. Backend, Deployment & Self-Hosting

**Backend einrichten** (Supabase, SQL-Editor → New query → Run, in dieser Reihenfolge):

1. `supabase-migration.sql` – Funde, Tagebuch, Storage, RLS
2. `supabase-feedback-migration.sql` – Feedback
3. `supabase-groups-migration.sql` – Gruppen & Rollen
4. `supabase-public-catalog-migration.sql` – öffentlicher Katalog
5. `supabase-privacy-migration.sql` – Konto-Löschung
6. `supabase-stratigraphy-migration.sql` – Befunde & Harris-Matrix
7. `supabase-vertical-migration.sql` – vertikale Einmessung (Höhe/Tiefe)
8. `supabase-finddata-migration.sql` – Mengenfunde & Datierung
9. `supabase-license-migration.sql` – Lizenz/Zahlungsabsicherung (für den kommerziellen Betrieb)
   sowie optional `supabase-license-enforce.sql` für harte Backend-Durchsetzung
10. `supabase-fieldwork-migration.sql` – Verbleib/Lagerort, Proben, benutzerdefinierte Felder, Fund↔Befund
11. `supabase-audit-migration.sql` – Änderungs-Historie (Audit-Log)
12. `supabase-model-migration.sql` – Link zu 3D-Modellen (Photogrammetrie)

**Lokale Entwicklung:** `npm install`, dann `npm run dev` (Server auf
http://localhost:5173). Eine `.env` mit `VITE_SUPABASE_URL` und
`VITE_SUPABASE_ANON_KEY` ist empfohlen (Vorlage: `.env.example`).

**Veröffentlichen:** `npx vercel --prod`. Öffentliche Adresse:
https://ardoc-rho.vercel.app

**Self-Hosting:** Eine ausführliche Anleitung (eigener Server/nginx/Docker, eigenes
oder selbst-gehostetes Supabase) steht in `SELFHOSTING.md`.

## 9. Qualitätssicherung (Checks)

Im Ordner `checks/` liegt ein Prüf-Set (übernommen und angepasst aus dem
Schwesterprojekt GeoQuest). Mit `bash checks/run_all.sh` laufen:

- **safety_check.py** – Secrets, XSS-Muster, .env-Schutz, Seed-Koordinaten
- **contrast_check.py** – WCAG-Kontrast der Farben
- **check_features.sh** – Vorhandensein aller Kernfunktionen
- **perf_check.py** – Bundle-Größen (Initial-Last vs. nachgeladen)
- **smoke_test.mjs** – Vollständigkeit des Builds

Aktueller Stand: alle Checks bestehen (Kontrast: 0 kritische Befunde; Performance:
Initial-Last ~1 MB; Features: 17/17).

## 10. Entwicklungsverlauf

Das Projekt wurde im Juni 2026 reaktiviert und stark ausgebaut: neues Supabase-Backend
angebunden, Konfiguration in `.env` ausgelagert, öffentliches Deployment auf Vercel,
Funktions-Erläuterung und In-App-Fehlermeldung ergänzt. Anschließend wurden die
Roadmap-Features umgesetzt: Offline-Modus, Gruppen & Teamarbeit mit Rollen, öffentliche
Fundkataloge sowie DSGVO-Funktionen und eine Self-Hosting-Anleitung. Parallel wurden
WCAG-Kontrast und Ladezeiten verbessert und ein automatisiertes Prüf-Set eingeführt.

## 11. Roadmap (Stand: 10 von 11 umgesetzt)

**Umgesetzt:** Cloud-Sync · Nutzerspezifische Daten (RLS) · Kontrollierte Vokabulare ·
Offline-Modus · Benutzerrollen · Gruppen & Teamarbeit · Öffentliche Fundkataloge ·
Datenschutz & DSGVO · Self-Hosting · Erweiterte Statistiken (Zeitverlauf,
Kreuzanalyse, automatische Muster-Hinweise).

**Offen:** VR-Gruppenanalysen – gemeinsame Echtzeit-Sitzungen in VR mit remote
zugeschalteten Expert:innen. Das ist ein eigenständiges Großprojekt (Multiuser-WebXR)
und im Rahmen dieser App nicht seriös umsetzbar; die Seite „KI & Zukunft" zeigt dazu
eine Demo/Vision.

**Über die Roadmap hinaus** wurden zwei fachliche Werkzeuge ergänzt, die echte
Grabungsteams besonders schätzen: **Stratigraphie mit Harris-Matrix** und die
**vertikale Einmessung der Fundlage** (Höhe/Tiefe).

Die vollständige Roadmap ist in der App unter „KI & Zukunft" sichtbar.

## 12. Wartung & Weiterentwicklung

- **Neues Fund-Feld hinzufügen:** Feld in `FindForm.jsx` ergänzen, im Speichern-Objekt
  und in `syncService.js` (Mapping camelCase ↔ snake_case) sowie in der Supabase-Tabelle
  nachziehen.
- **Vokabulare pflegen:** `src/utils/constants.js` (LAD-BW-Begriffe).
- **Vor jedem Deploy:** `npm run build` + `bash checks/run_all.sh`, dann
  `npx vercel --prod`.
- **Empfohlene nächste fachliche Erweiterungen** (Archäologie): Stratigraphie/Harris-
  Matrix, vertikale Einmessung (Höhe/Tiefe), Mengenfunde mit Stückzahl, Offline-Karten.

## 13. Begleitende Dateien

| Datei | Inhalt |
|---|---|
| `ARDOC_Handbuch.md` | dieses Handbuch |
| `ARDOC_Audit.md` | technisches Audit & Empfehlungen |
| `SELFHOSTING.md` | Anleitung zum Selbst-Hosten |
| `SUPABASE_NEU_EINRICHTEN.md` | Supabase-Erstaufsetzung |
| `supabase-*.sql` | die fünf Datenbank-Migrationen |
| `checks/` | Qualitäts-Prüfskripte + README |
| `.env.example` | Vorlage für die Konfiguration |

---

*Gebaut von Team Maßbots Walldorf — FLL 2025/26 UNEARTHED.*
