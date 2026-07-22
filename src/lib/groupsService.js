import { supabase } from './supabase';

/**
 * ARDOC – Gruppen & Teamarbeit
 * Dünne Service-Schicht über Supabase. RLS regelt die Sichtbarkeit:
 * listMyGroups() liefert automatisch nur Gruppen, in denen man Mitglied ist.
 */

function displayNameFrom(user) {
  return user?.user_metadata?.name || user?.email || 'Mitglied';
}

export async function listMyGroups() {
  const { data, error } = await supabase
    .from('groups')
    .select('id, name, owner_id, invite_code, created_at, group_members(count)')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map((g) => ({
    ...g,
    memberCount: g.group_members?.[0]?.count ?? 0,
  }));
}

export async function createGroup(name) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('groups')
    .insert({ name: name.trim(), owner_id: user.id })
    .select()
    .single();
  if (error) throw error;
  // Owner-Mitgliedschaft legt der Trigger als 'admin' an – nur noch den Namen nachtragen.
  await supabase
    .from('group_members')
    .update({ member_name: displayNameFrom(user) })
    .eq('group_id', data.id)
    .eq('user_id', user.id);
  return data;
}

export async function joinByCode(code) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase.rpc('join_group_by_code', {
    code: code.trim(),
    display_name: displayNameFrom(user),
  });
  if (error) throw error;
  return data; // group id
}

export async function getMembers(groupId) {
  const { data, error } = await supabase
    .from('group_members')
    .select('id, user_id, member_name, role, created_at')
    .eq('group_id', groupId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function setRole(memberId, role) {
  const { error } = await supabase.from('group_members').update({ role }).eq('id', memberId);
  if (error) throw error;
}

export async function removeMember(memberId) {
  const { error } = await supabase.from('group_members').delete().eq('id', memberId);
  if (error) throw error;
}

export async function leaveGroup(groupId) {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', user.id);
  if (error) throw error;
}

export async function renameGroup(groupId, name) {
  const { error } = await supabase.from('groups').update({ name: name.trim() }).eq('id', groupId);
  if (error) throw error;
}

export async function deleteGroup(groupId) {
  const { error } = await supabase.from('groups').delete().eq('id', groupId);
  if (error) throw error;
}

/** Aktuelle User-ID (für UI-Rollenlogik). */
export async function currentUserId() {
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id || null;
}
