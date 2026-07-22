# ARDOC – Technisches Audit

Stand: 7. Juni 2026 · App-Version 1.0 · Prüfumfang: Build, Abhängigkeiten,
Sicherheit, Backend/RLS, Deployment, Erreichbarkeit/UX, Datenschutz.

Gesamteinschätzung: **Solide.** Die App baut und deployt fehlerfrei, die Datenhaltung
ist durch Row-Level-Security korrekt abgesichert, und der Kernfunktionsumfang ist
vollständig. Offene Punkte sind überschaubar und unten nach Priorität sortiert.

> **Update (7. Juni 2026):** Mehrere Befunde sind inzwischen behoben:
> Offline-Modus implementiert (Sync-Warteschlange); ein eigenes Prüf-Set unter
> `checks/` übernommen; WCAG-Kontrast verbessert (Offline-Banner 2.21→6.06:1,
> Sekundärtext `stein` auf ≥5.1:1); Code-Splitting umgesetzt (Initial-Last von
> ~2 MB auf **1,02 MB** gesenkt, three.js/charts werden nur noch bei Bedarf
> geladen). Alle Checks unter `checks/run_all.sh` bestehen.
>
> **Update 2 (8. Juni 2026):** WCAG-Kontrast jetzt **vollständig AA – 0 FAIL / 0 WARN**
> (Akzent-/Erfolgsfarben minimal abgedunkelt). Neu: automatisierte Tests (Vitest,
> `npm test`), GeoJSON- und FAIR-Archiv-Export, CIDOC-CRM mit PeriodO/Getty-AAT-URIs,
> Grabungsbericht-Generator, Dubletten-Prüfung der Inventarnummer, Foto-Annotation.

---

## 1. Build & Lauffähigkeit

| Prüfung | Ergebnis |
|---|---|
| `npm install` | OK (516 Pakete, ~15 s) |
| `npm run build` (Vite 6) | OK – 2982 Module, ~12 s, keine Fehler |
| Dev-Server | OK – startet, liefert HTTP 200 |
| Node-Kompatibilität | OK mit v22 und v24 |
| Live-Deployment (Vercel) | OK – öffentlich erreichbar, kein Login-Zwang davor |

Hinweis: Der Produktions-Build erzeugt einige große JS-Bündel (three.js ~601 kB,
Haupt-Bundle ~807 kB). Funktional unkritisch, aber siehe Empfehlung P3.

## 2. Abhängigkeiten & Schwachstellen

Ein sauberer Neu-Install meldet aktuell **2 Schwachstellen**, beide aus derselben
Wurzel: `dompurify` wird transitiv über `jspdf` (PDF-Export) eingezogen.

- Schweregrad: 1 moderat, 1 kritisch (XSS-/Prototype-Pollution-Klasse in dompurify).
- **Praktisches Risiko für ARDOC: gering.** jsPDF verarbeitet ausschließlich die
  eigenen, in der App erzeugten Funddaten – es wird kein fremder HTML-Input durch
  dompurify geschleust.
- Behebung erfordert `jspdf@4` (Breaking Change) → bewusst als geplante Wartung,
  nicht als Soforthotfix (siehe P2).

(Frühere Installationen meldeten bis zu 16 Schwachstellen aufgrund einer veralteten
`package-lock.json`; nach Neu-Installation reduziert sich das auf die genannten 2.)

## 3. Sicherheit

- **Supabase-Schlüssel im Browser-Bundle:** Korrekt und gewollt. Es handelt sich um
  den öffentlichen Publishable-/Anon-Key; der Schutz erfolgt über RLS, nicht über
  Geheimhaltung des Keys. Der geheime Service-Key ist **nicht** im Code – das wurde
  geprüft.
- **Row-Level-Security:** Aktiv auf `finds`, `diary_entries` und `feedback`.
  Lese-/Schreibzugriff ist je Nutzer auf `auth.uid() = user_id` beschränkt; Feedback
  ist „insert-only" für alle, Auslesen nur über das Dashboard. Sauber umgesetzt.
- **Offene Registrierung:** Jeder kann ein Konto anlegen (gewünscht: „jeder mit dem
  Handy soll Zugriff haben"). Fremde Daten bleiben durch RLS unsichtbar.
- **Kein Malware-/Schadcode, keine offensichtlichen Injection-Stellen** im
  durchgesehenen App-Code.

## 4. Backend / Datenbank

- Tabellen `finds`, `diary_entries` vorhanden und über die API erreichbar (leere
  Antwort bei anonymem Zugriff = RLS greift korrekt).
- Storage-Bucket `find-photos` mit nutzergebundenen Policies.
- Tabelle `feedback`: Migration (`supabase-feedback-migration.sql`) liegt vor und
  **muss noch eingespielt werden**, damit das neue Fehler-Formular live speichert.

## 5. Erreichbarkeit / UX

- Funktions-Erläuterung („Was ARDOC kann" + „So funktioniert ARDOC") ist auf Desktop
  und Handy über den „Features"-Tab erreichbar. ✔
- Fehler-/Feedback-Formular ist jetzt in den Einstellungen (handy-erreichbar) **und**
  auf „KI & Zukunft" eingebunden. ✔
- Die Roadmap auf „KI & Zukunft" war in der mobilen Navigation nicht erreichbar; es
  wurde ein Link von der Features-Seite ergänzt. ✔ (Optional ließe sich „KI & Zukunft"
  zusätzlich direkt in die untere Navileiste aufnehmen.)

## 6. Datenschutz / DSGVO (für produktiven Einsatz)

- Daten liegen auf Supabase (EU-Region). Für einen Einsatz über das Schülerprojekt
  hinaus fehlen: Datenschutzerklärung, Impressum, Hinweis zur Datenverarbeitung bei
  Registrierung sowie eine Lösch-/Auskunftsmöglichkeit. Für die FLL-Präsentation
  unkritisch, für echten Betrieb mit Nutzerdaten relevant (deckt sich mit den
  Roadmap-Punkten „Datenschutz & DSGVO" und „Self-Hosting").

## 7. Empfehlungen (priorisiert)

**P1 – jetzt:**
- `supabase-feedback-migration.sql` in Supabase ausführen, damit das Fehler-Formular
  live funktioniert.
- Bei der Registrierung: in Supabase entscheiden, ob „Confirm email" an oder aus sein
  soll (aus = bequemes Testen, an = verifizierte Adressen).

**P2 – bald:**
- `jspdf` auf v4 aktualisieren und PDF-Export einmal durchtesten, um die dompurify-
  Schwachstelle zu schließen.
- Optional „KI & Zukunft" direkt in die mobile Navileiste aufnehmen.

**P3 – später / bei produktivem Einsatz:**
- Bundle-Größe per Code-Splitting reduzieren (three.js nur auf der VR-Demo-Seite laden).
- DSGVO-Grundlagen ergänzen (Datenschutzerklärung, Impressum, Einwilligung).
- Automatische Backups der Supabase-Datenbank einrichten.
