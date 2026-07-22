# Cloud-KI einrichten (Google Gemini, kostenlos)

Diese Edge Function ist der sichere „Vermittler" zwischen App und Google Gemini.
Der API-Key liegt nur hier (serverseitig), nie in der Browser-App.

## 1. Kostenlosen Gemini-Key holen
1. https://aistudio.google.com öffnen, mit Google-Konto anmelden.
2. **Get API key** → **Create API key** → kopieren.
   (Free Tier: u. a. Gemini Flash, multimodal/Bilderkennung inklusive, mit Tageslimit.)

## 2. Secret in Supabase setzen
Dashboard → **Project Settings → Edge Functions → Secrets** → Add new secret:
- Name `GEMINI_API_KEY`, Wert = dein Key
- (optional) `GEMINI_MODEL`, z. B. `gemini-2.5-flash` (Standard) oder `gemini-2.5-flash-lite` (höheres Tageslimit)

## 3. Funktion deployen
Dashboard → **Edge Functions → Deploy a new function → Via Editor**, Name `ai-proxy`,
Inhalt aus `supabase/functions/ai-proxy/index.ts` einfügen → **Deploy**.
JWT-Verifizierung **angelassen** lassen – so nutzen nur angemeldete Nutzer den Proxy.

## 4. In der App aktivieren
Einstellungen → **Cloud-KI** einschalten. Danach funktioniert die Foto-Fundbestimmung
auf **jedem Gerät** (auch Handy), nicht nur auf Desktop-Chrome.

## Datenschutz-Hinweis
Bei eingeschalteter Cloud-KI werden die jeweils gesendeten Daten (z. B. ein Fund-Foto
oder Text) zur Verarbeitung an Google Gemini übertragen. Ohne den Schalter bleibt alles
on-device. Den Hinweis bitte in der Datenschutzerklärung ergänzen, bevor echte Daten
verarbeitet werden.
