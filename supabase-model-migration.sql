-- ══════════════════════════════════════════════════════════════
-- ARDOC – 3D-Modell / Photogrammetrie (R9, idempotent)
-- Im SQL-Editor ausführen.
-- ══════════════════════════════════════════════════════════════

-- Link zu einem 3D-Modell des Fundes (z.B. .glb/.gltf-Datei oder Sketchfab-Seite).
alter table public.finds add column if not exists model_url text;
