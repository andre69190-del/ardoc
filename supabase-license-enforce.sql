-- ══════════════════════════════════════════════════════════════
-- ARDOC – Lizenz: HARTE Backend-Durchsetzung (OPTIONAL, idempotent)
-- Voraussetzung: supabase-license-migration.sql wurde eingespielt.
--
-- Diese Migration verknüpft den Zugriff auf Funddaten zusätzlich mit der Lizenz:
-- Ist die Lizenz abgelaufen (valid_until + grace_months überschritten), liefert
-- bzw. akzeptiert die Datenbank KEINE Funde mehr – unabhängig davon, ob jemand
-- den Frontend-Sperrbildschirm umgeht. Das ist die eigentliche Absicherung,
-- besonders fürs Self-Hosting.
--
-- HINWEIS: Mit grace_months = 999 ist die Lizenz aktuell immer gültig
-- (license_valid() = true) -> diese Migration ändert das laufende Verhalten NICHT.
-- ══════════════════════════════════════════════════════════════

-- finds: bestehende Policies um  AND public.license_valid()  erweitern
drop policy if exists "view finds"   on public.finds;
drop policy if exists "insert finds" on public.finds;
drop policy if exists "update finds" on public.finds;
drop policy if exists "delete finds" on public.finds;
drop policy if exists "public read published finds" on public.finds;

create policy "view finds" on public.finds for select
  using (public.license_valid() and (
    user_id = auth.uid()
    or (group_id is not null and public.is_group_member(group_id))
  ));

create policy "insert finds" on public.finds for insert
  with check (public.license_valid() and user_id = auth.uid());

create policy "update finds" on public.finds for update
  using (public.license_valid() and (
    user_id = auth.uid()
    or (group_id is not null and public.my_group_role(group_id) in ('admin','editor'))
  ));

create policy "delete finds" on public.finds for delete
  using (public.license_valid() and (
    user_id = auth.uid()
    or (group_id is not null and public.my_group_role(group_id) = 'admin')
  ));

create policy "public read published finds" on public.finds for select
  to anon, authenticated
  using (public.license_valid() and is_public = true);

-- Rückgängig machen (Durchsetzung wieder lösen): einfach
-- supabase-groups-migration.sql + supabase-public-catalog-migration.sql erneut
-- ausführen – sie setzen die Policies ohne Lizenzbindung neu.
