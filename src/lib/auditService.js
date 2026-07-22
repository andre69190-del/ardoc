import { supabase } from './supabase';

/**
 * ARDOC – Änderungs-Historie (R2).
 * Liest das Audit-Log eines Fundes (Anlegen/Ändern/Löschen) aus Supabase.
 * Benötigt die Migration supabase-audit-migration.sql. Ohne Konto/Cloud leer.
 */
export async function getFindHistory(supabaseId) {
  if (!supabaseId) return [];
  try {
    const { data, error } = await supabase
      .from('audit_log')
      .select('id, action, summary, changed_at')
      .eq('table_name', 'finds')
      .eq('row_id', String(supabaseId))
      .order('changed_at', { ascending: false })
      .limit(50);
    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}
