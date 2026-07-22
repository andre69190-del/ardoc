# Supabase neu einrichten (Login & Cloud-Sync)

Das alte Supabase-Projekt existiert nicht mehr (kostenlose Projekte werden nach
längerer Inaktivität gelöscht). Der **Demo-Modus läuft trotzdem** – nur Login,
Registrierung und Cloud-Sync brauchen ein neues Backend. So stellst du es wieder her:

## 1. Neues Supabase-Projekt anlegen
1. Auf https://supabase.com einloggen → **New project**.
2. Name z. B. `ardoc`, Region **eu-west-1** (oder eine nahe Region), Passwort vergeben.
3. Warten, bis das Projekt fertig erstellt ist (~2 Min).

## 2. Datenbank-Schema einspielen
1. Im Projekt links auf **SQL Editor** → **New query**.
2. Den kompletten Inhalt der Datei `supabase-migration.sql` (liegt im Projektordner)
   hineinkopieren und **Run** klicken.
   → Das legt die Tabellen `finds`, `diary_entries`, die Sicherheits-Policies und
   den Foto-Bucket an. Die Datei ist idempotent, mehrfaches Ausführen schadet nicht.

## 3. Zugangsdaten eintragen
1. Im Projekt: **Project Settings → API**.
2. Kopiere **Project URL** und den **anon public** Key.
3. Im Projektordner die Datei `.env.example` zu `.env` kopieren und ausfüllen:

   ```
   VITE_SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
   VITE_SUPABASE_ANON_KEY=dein-anon-public-key
   ```

## 4. Auth-Einstellung (wichtig fürs Testen)
- **Authentication → Providers → Email** aktiviert lassen.
- Zum schnellen Testen: **Authentication → Sign In / Providers → "Confirm email"**
  ausschalten, sonst muss jede Registrierung erst per E-Mail bestätigt werden.

## 5. Starten
```
npm install
npm run dev
```
Login und Registrierung sollten jetzt funktionieren. Daten der eingeloggten
Nutzer werden mit Supabase synchronisiert; Fotos landen im Bucket `find-photos`.

---

## Was am Code geändert wurde
- `src/lib/supabase.js` liest URL und Key jetzt aus den Umgebungsvariablen
  (`.env`) statt fest im Code – sauberer und du kannst die Schlüssel geheim halten.
- `.env.example` als Vorlage hinzugefügt.
- `.gitignore` hinzugefügt, damit `.env` und `node_modules` nicht geteilt werden.

Falls du **kein** Backend willst, kann der Login auch komplett entfernt werden,
sodass die App rein lokal (Demo-Modus) läuft – sag einfach Bescheid.
