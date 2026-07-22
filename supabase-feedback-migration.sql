-- ══════════════════════════════════════════════════════════════
-- ARDOC – Feedback / Fehlermeldungen (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- Kann mehrfach ausgeführt werden ohne Fehler.
-- ══════════════════════════════════════════════════════════════

DROP TABLE IF EXISTS public.feedback CASCADE;

CREATE TABLE public.feedback (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  category TEXT,                       -- 'bug' | 'idea' | 'question' | 'other'
  message TEXT NOT NULL,
  email TEXT,                          -- optionaler Rückkanal
  app_version TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Jeder darf Feedback einreichen – auch nicht eingeloggte / Demo-Nutzer.
DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.feedback;
CREATE POLICY "Anyone can submit feedback"
  ON public.feedback FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Bewusst KEINE SELECT/UPDATE/DELETE-Policy:
-- Niemand kann Feedback über die API auslesen oder ändern.
-- Du liest alle Meldungen im Supabase-Dashboard unter
--   Table Editor -> feedback   (Service-Role umgeht RLS).

CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON public.feedback(created_at DESC);
