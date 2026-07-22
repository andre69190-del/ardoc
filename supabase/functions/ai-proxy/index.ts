// ARDOC – Cloud-KI-Proxy (Google Gemini)
//
// Hält den geheimen Gemini-API-Key serverseitig (er darf NIE in die Browser-App).
// Die App ruft diese Funktion über den Supabase-Client auf; nur eingeloggte
// Nutzer (gültiges JWT) kommen durch. Unterstützt Text- und Bild-Anfragen.
//
// Secrets (Supabase -> Edge Functions -> Secrets):
//   GEMINI_API_KEY   – kostenloser Key aus Google AI Studio (aistudio.google.com)
//   GEMINI_MODEL     – optional, Standard: gemini-2.5-flash
//
// Deploy:  supabase functions deploy ai-proxy
// (JWT-Verifizierung AN lassen, damit nur angemeldete Nutzer den Proxy nutzen.)

const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-2.5-flash";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) return json({ error: "GEMINI_API_KEY fehlt" }, 500);

    const { task, prompt, image } = await req.json().catch(() => ({}));
    const parts: Record<string, unknown>[] = [];
    if (prompt) parts.push({ text: String(prompt) });
    if (task === "vision" && typeof image === "string") {
      const m = image.match(/^data:(.*?);base64,(.*)$/);
      if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
    }
    if (parts.length === 0) return json({ error: "leere Anfrage" }, 400);

    const body = {
      contents: [{ parts }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
    };

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!r.ok) {
      const detail = await r.text();
      console.error("[ai-proxy] Gemini error:", r.status, detail);
      return json({ error: `Gemini ${r.status}` }, 502);
    }

    const data = await r.json();
    const text = (data?.candidates?.[0]?.content?.parts ?? [])
      .map((p: { text?: string }) => p.text)
      .filter(Boolean)
      .join("\n")
      .trim();

    return json({ text });
  } catch (err) {
    console.error("[ai-proxy] error:", err);
    return json({ error: "interner Fehler" }, 500);
  }
});
