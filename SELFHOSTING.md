# ARDOC selbst hosten

ARDOC besteht aus zwei Teilen: einer statischen Web-App (Frontend) und einem
Supabase-Backend (Datenbank, Auth, Datei-Storage). Beide lassen sich auf eigener
Infrastruktur betreiben – z. B. für Institutionen oder Landesämter, die volle
Kontrolle über ihre Daten möchten.

## Überblick

| Teil | Was | Womit |
|---|---|---|
| Frontend | statische Dateien aus `dist/` | beliebiger Webserver, Netlify, Vercel, eigener nginx |
| Backend | Datenbank + Auth + Storage | gehostetes Supabase **oder** selbst-gehostetes Supabase |

Die App ist vollständig **über Umgebungsvariablen konfigurierbar** – es muss kein
Code angepasst werden, nur `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY`.

## 1. Backend bereitstellen

**Variante A – eigenes Supabase-Projekt (gehostet):** Projekt auf supabase.com
anlegen (siehe `SUPABASE_NEU_EINRICHTEN.md`).

**Variante B – Supabase selbst hosten:** Supabase ist Open Source und kann per
Docker auf eigenem Server laufen (siehe supabase.com/docs/guides/self-hosting).
Danach erhält man eine eigene Projekt-URL und einen anon/publishable Key.

In beiden Fällen die SQL-Migrationen in dieser Reihenfolge im SQL-Editor ausführen:

1. `supabase-migration.sql` (Funde, Tagebuch, Storage, RLS)
2. `supabase-feedback-migration.sql` (Fehler-/Feedback-Tabelle)
3. `supabase-groups-migration.sql` (Gruppen, Rollen)
4. `supabase-public-catalog-migration.sql` (öffentlicher Katalog)
5. `supabase-privacy-migration.sql` (Konto-Löschung)
6. `supabase-stratigraphy-migration.sql` (Befunde & Harris-Matrix)
7. `supabase-vertical-migration.sql` (vertikale Einmessung)
8. `supabase-finddata-migration.sql` (Mengenfunde & Datierung)
9. `supabase-license-migration.sql` (Lizenz/Zahlungsabsicherung)
   – optional zusätzlich `supabase-license-enforce.sql` (harte Durchsetzung)
10. `supabase-fieldwork-migration.sql` (Verbleib, Proben, Custom-Felder, Fund↔Befund)
11. `supabase-audit-migration.sql` (Änderungs-Historie)
12. `supabase-model-migration.sql` (3D-Modell-Link)

## 2. Frontend konfigurieren & bauen

```bash
# .env anlegen (Vorlage: .env.example)
VITE_SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
VITE_SUPABASE_ANON_KEY=dein-anon-public-key

npm install
npm run build      # erzeugt den Ordner dist/
```

## 3. Frontend ausliefern

`dist/` ist eine statische Single-Page-App. Wichtig: alle Routen müssen auf
`index.html` umgeleitet werden (SPA-Fallback).

**nginx-Beispiel:**

```nginx
server {
  listen 80;
  root /var/www/ardoc/dist;
  index index.html;
  location / {
    try_files $uri $uri/ /index.html;
  }
  # Service Worker nicht cachen
  location = /sw.js { add_header Cache-Control "no-cache"; }
}
```

**Docker (statisch mit nginx):**

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# SPA-Fallback in die nginx-Konfig eintragen (siehe oben)
```

Für Netlify/Vercel ist der Fallback bereits in `netlify.toml` bzw. `vercel.json`
hinterlegt.

## 4. Checks vor dem Ausrollen

```bash
npm run build
bash checks/run_all.sh
```

## Datenhoheit

Beim Self-Hosting liegen alle Daten (Datenbank + Fotos) ausschließlich auf der
eigenen Infrastruktur. Backups, Verschlüsselung und Zugriffsrichtlinien liegen dann
vollständig in eurer Hand – das deckt den Roadmap-Punkt „Self-Hosting Option" ab.
