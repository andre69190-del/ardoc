-- ══════════════════════════════════════════════════════════════
-- ARDOC – Vertikale Einmessung der Fundlage (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen.
-- ══════════════════════════════════════════════════════════════

-- Höhe über Normalnull (in Metern) und Tiefe unter der Oberfläche (in cm).
alter table public.finds add column if not exists elevation_m numeric;
alter table public.finds add column if not exists depth_cm numeric;
