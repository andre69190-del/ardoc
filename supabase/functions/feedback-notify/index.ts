// ARDOC – Feedback-Benachrichtigung per E-Mail
//
// Supabase Edge Function (Deno). Wird von einem Database-Webhook bei jedem
// INSERT in die Tabelle `feedback` aufgerufen und verschickt eine E-Mail über
// den Dienst Resend (https://resend.com, kostenloser Tarif).
//
// Benötigte Secrets (Supabase -> Project Settings -> Edge Functions -> Secrets,
// bzw. `supabase secrets set ...`):
//   RESEND_API_KEY   – API-Schlüssel von Resend
//   FEEDBACK_TO      – Empfänger-Adresse (z. B. massbots.walldorf@gmail.com)
//   FEEDBACK_FROM    – verifizierte Absender-Adresse bei Resend
//                      (zum Test: "onboarding@resend.dev")
//
// Deploy:  supabase functions deploy feedback-notify --no-verify-jwt
// Webhook: Supabase -> Database -> Webhooks -> "Create a new hook"
//          Table: feedback, Events: INSERT, Type: Supabase Edge Function,
//          Edge Function: feedback-notify.

interface FeedbackRow {
  id?: string;
  category?: string;
  message?: string;
  email?: string | null;
  app_version?: string | null;
  user_agent?: string | null;
  created_at?: string;
}

const CATEGORY_LABEL: Record<string, string> = {
  bug: "🐞 Fehler",
  idea: "💡 Idee",
  question: "❓ Frage",
  other: "✉️ Sonstiges",
};

function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

Deno.serve(async (req) => {
  try {
    const apiKey = Deno.env.get("RESEND_API_KEY");
    const to = Deno.env.get("FEEDBACK_TO");
    const from = Deno.env.get("FEEDBACK_FROM") ?? "onboarding@resend.dev";
    if (!apiKey || !to) {
      return new Response("Missing RESEND_API_KEY or FEEDBACK_TO", { status: 500 });
    }

    // Database-Webhook sendet { type, table, record, old_record }.
    const payload = await req.json().catch(() => ({}));
    const row: FeedbackRow = payload?.record ?? payload ?? {};

    const cat = CATEGORY_LABEL[row.category ?? "other"] ?? row.category ?? "Feedback";
    const subject = `ARDOC ${cat}: neue Meldung`;
    const html = `
      <h2>Neue ARDOC-Meldung</h2>
      <p><strong>Art:</strong> ${esc(cat)}</p>
      <p><strong>Nachricht:</strong></p>
      <blockquote style="border-left:3px solid #B85042;padding-left:12px;color:#333">${esc(row.message)}</blockquote>
      <p><strong>Antwort-E-Mail:</strong> ${esc(row.email) || "—"}</p>
      <hr>
      <p style="color:#888;font-size:12px">
        App-Version: ${esc(row.app_version)}<br>
        Zeitpunkt: ${esc(row.created_at)}<br>
        User-Agent: ${esc(row.user_agent)}
      </p>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `ARDOC Feedback <${from}>`,
        to: [to],
        subject,
        html,
        ...(row.email ? { reply_to: row.email } : {}),
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("[feedback-notify] Resend error:", res.status, detail);
      return new Response(`Resend error: ${res.status}`, { status: 502 });
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[feedback-notify] error:", err);
    return new Response("Internal error", { status: 500 });
  }
});
