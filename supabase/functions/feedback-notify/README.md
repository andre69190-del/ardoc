# Feedback-E-Mail einrichten (Resend)

Das Feedback-Formular speichert Meldungen in der Tabelle `feedback`. Diese
Edge Function schickt zusätzlich bei jeder neuen Meldung eine E-Mail.

## 1. Resend-Konto + API-Key
1. Auf https://resend.com kostenlos registrieren.
2. Unter **API Keys** einen Key erstellen und kopieren. (NIE in eine Datei/Repo schreiben!)
3. Zum Testen kannst du als Absender `onboarding@resend.dev` nutzen. Für eine
   eigene Absenderadresse später eine Domain in Resend verifizieren.

## 2. Secrets in Supabase setzen
Im Terminal (Supabase CLI, im Projektordner):
```bash
supabase secrets set RESEND_API_KEY=re_dein_key
supabase secrets set FEEDBACK_TO=massbots.walldorf@gmail.com
supabase secrets set FEEDBACK_FROM=onboarding@resend.dev
```
(Alternativ im Dashboard: Project Settings → Edge Functions → Secrets.)

## 3. Funktion deployen
```bash
supabase functions deploy feedback-notify --no-verify-jwt
```

## 4. Database-Webhook anlegen
Supabase-Dashboard → **Database → Webhooks → Create a new hook**:
- Name: `feedback-email`
- Table: `feedback`
- Events: **Insert**
- Type: **Supabase Edge Function** → `feedback-notify`

## Testen
Im Feedback-Formular der App eine Meldung senden → es sollte eine E-Mail an
`FEEDBACK_TO` ankommen. Klappt es nicht, in Supabase unter
**Edge Functions → feedback-notify → Logs** nachsehen.

## Ohne Programmierung (Alternative)
Statt der Edge Function geht auch: **Database Webhook → HTTP Request** an einen
Automatisierungsdienst (Zapier/Make), der die E-Mail verschickt. Oder einfach
die Meldungen im **Table Editor → feedback** ansehen.
