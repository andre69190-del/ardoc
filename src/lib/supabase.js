import { createClient } from '@supabase/supabase-js';

// Zugangsdaten kommen aus der .env-Datei (siehe .env.example).
// In der .env / .env.local eintragen:
//   VITE_SUPABASE_URL=...
//   VITE_SUPABASE_ANON_KEY=...
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '[ARDOC] Supabase ist nicht konfiguriert. Bitte VITE_SUPABASE_URL und ' +
    'VITE_SUPABASE_ANON_KEY in der .env-Datei setzen (Vorlage: .env.example). ' +
    'Der Demo-Modus funktioniert auch ohne diese Werte.'
  );
}

// Fallback-Werte (öffentlicher Publishable-Key – landet ohnehin im Browser-Bundle,
// die Daten sind über die RLS-Regeln in Supabase geschützt). So funktioniert das
// Deployment auch ohne gesetzte Env-Variablen; lokal hat die .env Vorrang.
const FALLBACK_URL = 'https://xejodvmawbghqwkkhziu.supabase.co';
const FALLBACK_KEY = 'sb_publishable_IgGelpxEUrqAewVpyx5Ktg_MS5mKTSG';

// Sitzung explizit im localStorage halten. Ohne diese Angabe fällt supabase-js
// in manchen mobilen/PWA-Kontexten (z. B. iOS „Zum Home-Bildschirm") auf einen
// flüchtigen In-Memory-Speicher zurück – dann ist man nach jedem Reload abgemeldet.
const authStorage =
  typeof window !== 'undefined' && window.localStorage ? window.localStorage : undefined;

// Schlanke In-Tab-Sperre statt der tab-übergreifenden Web-Locks-API.
// Verhindert den Fehler „Acquiring an exclusive Navigator LockManager lock … timed
// out", der auftritt, wenn ein anderer (z. B. hängender) Tab den Auth-Lock hält.
// Operationen mit gleichem Namen werden innerhalb des Tabs nacheinander ausgeführt.
const _locks = {};
function inTabLock(name, _acquireTimeout, fn) {
  const prev = _locks[name] || Promise.resolve();
  let release;
  const next = new Promise((r) => { release = r; });
  _locks[name] = prev.then(() => next);
  return prev.then(() => {
    const done = Promise.resolve().then(fn);
    done.then(release, release);
    return done;
  });
}

export const supabase = createClient(
  supabaseUrl || FALLBACK_URL,
  supabaseAnonKey || FALLBACK_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: authStorage,
      lock: inTabLock,
      // storageKey bewusst NICHT geändert, damit bestehende Anmeldungen erhalten bleiben.
    },
  }
);
