-- ══════════════════════════════════════════════════════════════
-- ARDOC – Supabase Migration (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- Kann mehrfach ausgeführt werden ohne Fehler!
-- ══════════════════════════════════════════════════════════════

-- ── Alte Tabellen droppen (falls vorhanden) ────────────────
-- CASCADE entfernt automatisch auch die zugehörigen Policies.
-- (Tabellen zuerst droppen, damit keine "relation does not exist"-Fehler
--  bei einer brandneuen Datenbank auftreten.)
DROP TABLE IF EXISTS public.finds CASCADE;
DROP TABLE IF EXISTS public.diary_entries CASCADE;

-- ── Alte Storage-Policies droppen (storage.objects existiert immer) ──
DROP POLICY IF EXISTS "Users can upload own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own photos" ON storage.objects;

-- ── Finds Tabelle ────────────────────────────────────────────
CREATE TABLE public.finds (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  local_id INTEGER,
  inventory_number TEXT,
  site_name TEXT,
  context TEXT,
  find_type TEXT,
  material TEXT,
  find_date TEXT,
  finder TEXT,
  condition TEXT,
  status TEXT,
  length_mm NUMERIC,
  width_mm NUMERIC,
  height_mm NUMERIC,
  weight_g NUMERIC,
  latitude NUMERIC,
  longitude NUMERIC,
  interpretation TEXT,
  color TEXT,
  surface TEXT,
  notes TEXT,
  photos JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── Diary Entries Tabelle ────────────────────────────────────
CREATE TABLE public.diary_entries (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  local_id INTEGER,
  date TEXT,
  weather TEXT,
  team_members TEXT,
  work_area TEXT,
  activities TEXT,
  problems TEXT,
  mood TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Row Level Security ───────────────────────────────────────
ALTER TABLE public.finds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diary_entries ENABLE ROW LEVEL SECURITY;

-- Finds RLS
CREATE POLICY "Users can view own finds"
  ON public.finds FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own finds"
  ON public.finds FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own finds"
  ON public.finds FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own finds"
  ON public.finds FOR DELETE USING (auth.uid() = user_id);

-- Diary RLS
CREATE POLICY "Users can view own diary"
  ON public.diary_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own diary"
  ON public.diary_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own diary"
  ON public.diary_entries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own diary"
  ON public.diary_entries FOR DELETE USING (auth.uid() = user_id);

-- ── Indexes ──────────────────────────────────────────────────
CREATE INDEX idx_finds_user_id ON public.finds(user_id);
CREATE INDEX idx_diary_user_id ON public.diary_entries(user_id);

-- ══════════════════════════════════════════════════════════════
-- STORAGE: Bucket für Fund-Fotos
-- ══════════════════════════════════════════════════════════════

-- Bucket erstellen (nur wenn noch nicht vorhanden)
INSERT INTO storage.buckets (id, name, public)
VALUES ('find-photos', 'find-photos', false)
ON CONFLICT (id) DO NOTHING;

-- RLS: User können eigene Fotos hochladen (Pfad: user_id/...)
CREATE POLICY "Users can upload own photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'find-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- RLS: User können eigene Fotos lesen
CREATE POLICY "Users can view own photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'find-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- RLS: User können eigene Fotos löschen
CREATE POLICY "Users can delete own photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'find-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
