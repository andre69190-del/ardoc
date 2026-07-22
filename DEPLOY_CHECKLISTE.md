# ARDOC – Deploy-Checkliste (vor der Vorstellung)

Stand: 26.06.2026 · Ziel: alle gesammelten Verbesserungen live bringen.

---

## 1 · Datenbank vorbereiten (einmalig)

- [ ] In Supabase → SQL Editor die Datei **`supabase-finds-columns.sql`** ausführen
      (legt die Spalte `munsell` an und aktiviert Realtime für Live-Sync).
- [ ] Keine Fehlermeldung? Dann weiter.

## 2 · Lokal testen

- [ ] Terminal im Projektordner öffnen.
- [ ] `npm test` → **alle Tests grün** (Playwright-E2E läuft separat, nicht über vitest).
- [ ] `npm run build` → **Build ohne Fehler**.

## 3 · Deploy

- [ ] `npx vercel --prod`
- [ ] Auf das Ergebnis der Deploy-Ausgabe (URL) warten – „Production: …".

## 4 · Nach dem Deploy prüfen (am besten Handy + Laptop)

- [ ] Seite **einmal online neu laden** (zieht die neue Version in den Service Worker).
- [ ] **Login**: anmelden – kein Endlos-Spinner mehr.
- [ ] **Dashboard**: auf eine Fundtyp-Kachel (z. B. „Keramik 5") tippen → gefilterte Fundliste erscheint.
- [ ] **Installieren-Button**: Banner „ARDOC als App installieren" erscheint (Android/Desktop) bzw. iOS-Hinweis (Safari).
- [ ] **Inventar-Kürzel** (optional): Einstellungen → Standard-Werte → Kürzel z. B. „YW" setzen.
- [ ] **Sync-Test**: am Handy einen Fund speichern → am Laptop mit demselben Konto anmelden → Fund ist da.

## 5 · Für die Vorführung

- [ ] Wichtige Seiten **einmal online öffnen** (Funde, Erfassen, Tagebuch, Stratigraphie), damit sie offline im Cache liegen.
- [ ] Entscheidung: **Demo-Modus** (komplett offline, kein Konto – sicher ohne WLAN) **oder** Live-Sync mit Konto.
- [ ] App auf dem Vorführgerät **installieren** (Banner oder Browser-Menü ⋮ → „App installieren").

---

### Was in diesem Build neu/behoben ist
1. Login-Deadlock behoben (kein hängender Spinner).
2. Dashboard-Kacheln klickbar → gefilterte Fundliste.
3. Sichtbarer „App installieren"-Button (Android/Desktop) + iOS-Hinweis.
4. Inventar-Kürzel gegen doppelte Nummern bei mehreren Offline-Geräten.
5. Test-Suite repariert (`npm test` läuft sauber durch).
6. Karte überlagert nicht mehr die untere Navigationsleiste (z-index/Stacking).
7. Fehlende Fundtyp-Icons ergänzt (Baumaterial, Organisch) – kein „?" mehr; auch in Diagramm-Farben und Karten-Markern.

### Falls etwas klemmt
- **Banner „Installieren" fehlt:** App evtl. schon installiert, oder Browser-Menü ⋮ → „App installieren" nutzen. iOS nur über Safari.
- **„Spalte … fehlt" beim Speichern:** Schritt 1 (SQL) wurde übersprungen.
- **Sync überträgt nichts:** ein Gerät ist im Demo-Modus – auf beiden mit Konto anmelden.
