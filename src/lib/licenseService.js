import { supabase } from './supabase';

/**
 * ARDOC – Lizenzstatus
 * Liest den Lizenzstatus über die Supabase-Funktion license_status().
 * Fail-open: Bei jedem Fehler (z.B. Migration noch nicht eingespielt, offline)
 * gilt die App als gültig lizenziert – so kann nie versehentlich gesperrt werden.
 */
export async function getLicenseStatus() {
  try {
    const { data, error } = await supabase.rpc('license_status');
    if (error || !data) return { isValid: true, _fallback: true };
    return data;
  } catch {
    return { isValid: true, _fallback: true };
  }
}
