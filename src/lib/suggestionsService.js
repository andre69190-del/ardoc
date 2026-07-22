import { supabase } from './supabase';

/**
 * ARDOC – Citizen Science: Bestimmungsvorschläge.
 * Ehrenamtliche/Lernende schlagen zu ÖFFENTLICHEN Funden eine Bestimmung vor;
 * die Fund-Eigentümer (Fachleute) bestätigen oder lehnen ab.
 */

/** Reicht einen Vorschlag zu einem öffentlichen Fund ein. */
export async function submitSuggestion(findId, data) {
  const payload = {
    find_id: findId,
    suggested_type: data.suggestedType?.trim() || null,
    suggested_material: data.suggestedMaterial?.trim() || null,
    suggested_epoch: data.suggestedEpoch?.trim() || null,
    note: data.note?.trim() || null,
    author_name: data.authorName?.trim() || null,
  };
  const { data: auth } = await supabase.auth.getUser();
  if (auth?.user?.id) payload.author_id = auth.user.id;
  const { error } = await supabase.from('find_suggestions').insert(payload);
  if (error) throw error;
}

/** Lädt alle Vorschläge zu einem bestimmten Fund (neueste zuerst). */
export async function listSuggestionsForFind(findId) {
  const { data, error } = await supabase
    .from('find_suggestions')
    .select('*')
    .eq('find_id', findId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Lädt offene Vorschläge zu den eigenen Funden (für die Fachprüfung). */
export async function listSuggestionsForMyFinds(userId) {
  const { data, error } = await supabase
    .from('find_suggestions')
    .select('*, finds!inner(user_id, inventory_number, site_name)')
    .eq('finds.user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Setzt den Status eines Vorschlags (nur Fund-Eigentümer). */
export async function setSuggestionStatus(id, status) {
  const { error } = await supabase
    .from('find_suggestions')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}
