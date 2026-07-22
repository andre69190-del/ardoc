// Vercel Serverless Function – hält das kostenlose Supabase-Projekt wach.
// Wird per Vercel-Cron (siehe vercel.json) regelmäßig aufgerufen und macht eine
// winzige Datenbank-Abfrage, damit der 7-Tage-Inaktivitäts-Timer zurückgesetzt
// wird. Nutzt dieselben Umgebungsvariablen wie die App (im Vercel-Projekt
// bereits gesetzt) – es ist KEINE neue Konfiguration nötig.

export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    res.status(500).json({ ok: false, error: 'Supabase-Variablen fehlen' });
    return;
  }

  try {
    const r = await fetch(`${url}/rest/v1/finds?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    // 200 (ok) oder 401/403 (RLS) sind beide in Ordnung – die DB hat die
    // Anfrage verarbeitet, der Inaktivitäts-Timer ist zurückgesetzt.
    res.status(200).json({ ok: true, status: r.status, at: new Date().toISOString() });
  } catch (e) {
    res.status(200).json({ ok: false, error: String(e && e.message || e) });
  }
}
