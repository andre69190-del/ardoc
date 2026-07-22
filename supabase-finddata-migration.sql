-- ══════════════════════════════════════════════════════════════
-- ARDOC – Erweiterte Funddaten: Mengenfunde & Datierung (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen.
-- ══════════════════════════════════════════════════════════════

-- Stückzahl für Mengenfunde (z.B. "52 Wandscherben"); Standard 1 = Einzelfund.
alter table public.finds add column if not exists quantity integer;

-- Datierung: Methode (typologisch / stratigraphisch / ¹⁴C / historisch / …)
-- und Sicherheitsgrad (gesichert / wahrscheinlich / vermutet).
alter table public.finds add column if not exists dating_method text;
alter table public.finds add column if not exists dating_certainty text;
