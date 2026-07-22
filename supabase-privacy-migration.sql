-- ══════════════════════════════════════════════════════════════
-- ARDOC – DSGVO: Konto- & Datenlöschung (idempotent)
-- Im SQL-Editor des Supabase-Projekts ausführen (SQL Editor -> New query).
-- ══════════════════════════════════════════════════════════════

-- Löscht das eigene Konto inkl. aller damit verknüpften Daten (DSGVO Art. 17).
-- finds / diary_entries / group_members hängen per ON DELETE CASCADE am auth-User
-- und werden automatisch mitgelöscht; eigene Fotos werden vorab aus dem Storage
-- entfernt. Aufruf aus der App per supabase.rpc('delete_my_account').
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, storage, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Nicht angemeldet';
  end if;

  -- Eigene Fund-Fotos aus dem Storage löschen (Pfad: <user_id>/...)
  delete from storage.objects
   where bucket_id = 'find-photos'
     and (storage.foldername(name))[1] = uid::text;

  -- Auth-User löschen -> CASCADE entfernt finds, diary_entries, group_members,
  -- eigene groups (und deren Mitgliedschaften).
  delete from auth.users where id = uid;
end;
$$;

-- Nur eingeloggte Nutzer dürfen die Funktion aufrufen.
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
