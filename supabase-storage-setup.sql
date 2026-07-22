-- ══════════════════════════════════════════════════════════════
-- ARDOC – Storage-Bucket für Fund-Fotos
-- Im Supabase-SQL-Editor ausführen.
--
-- WICHTIG: Ohne diesen Bucket werden Fotos als base64 DIREKT im Fund-Datensatz
-- gespeichert. Beim Anmelden lädt die App dann ALLE Funde inkl. dieser riesigen
-- base64-Daten auf einmal – das kann den Abruf „hängen" lassen.
-- Mit dem Bucket landen Fotos im Storage; im Datensatz steht nur der kurze Pfad.
-- ══════════════════════════════════════════════════════════════

-- 1) Privaten Bucket anlegen
insert into storage.buckets (id, name, public)
values ('find-photos', 'find-photos', false)
on conflict (id) do nothing;

-- 2) Zugriffsregeln: eingeloggte Nutzer dürfen nur ihren eigenen Ordner
--    (Pfad beginnt mit {user_id}/...) lesen/schreiben.
drop policy if exists "find-photos read own" on storage.objects;
create policy "find-photos read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'find-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "find-photos insert own" on storage.objects;
create policy "find-photos insert own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'find-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "find-photos update own" on storage.objects;
create policy "find-photos update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'find-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "find-photos delete own" on storage.objects;
create policy "find-photos delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'find-photos' and (storage.foldername(name))[1] = auth.uid()::text);
