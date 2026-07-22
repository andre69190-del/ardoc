import { supabase } from './supabase';

/**
 * ARDOC – Öffentlicher Fundkatalog
 * Liest ausschließlich veröffentlichte Funde (is_public = true). Funktioniert
 * auch ohne Login, da die RLS-Policy "public read published finds" anonymen
 * Zugriff auf genau diese Datensätze erlaubt. Es werden nur katalog-relevante
 * Spalten angefragt (keine Fotos, kein user_id).
 */

// Felder, die der Katalog anzeigt (nur diese werden – falls vorhanden – verwendet).
const DISPLAY_FIELDS = [
  'id', 'inventory_number', 'site_name', 'context', 'find_type', 'find_category', 'epoch',
  'material', 'find_date', 'condition', 'status', 'length_mm', 'width_mm', 'height_mm',
  'weight_g', 'latitude', 'longitude', 'interpretation', 'color', 'surface', 'created_at',
];

export async function fetchPublicFinds() {
  // Spaltenrobust: '*' wählt nur die tatsächlich vorhandenen Spalten – so kann der
  // Katalog nicht an einer (noch) fehlenden Spalte wie epoch/find_category scheitern.
  // Es werden trotzdem KEINE Fotos geladen (die liegen im privaten Storage, nicht in finds).
  const { data, error } = await supabase
    .from('finds')
    .select('*')
    .eq('is_public', true);
  if (error) {
    console.error('[ARDOC] Katalog-Abfrage fehlgeschlagen:', error.code, error.message);
    throw error;
  }
  // Nur Anzeigefelder behalten und clientseitig nach Funddatum sortieren (robust gegen fehlende Spalte).
  const rows = (data || []).map((r) => {
    const o = {};
    for (const k of DISPLAY_FIELDS) if (k in r) o[k] = r[k];
    return o;
  });
  rows.sort((a, b) => String(b.find_date || b.created_at || '').localeCompare(String(a.find_date || a.created_at || '')));
  return rows;
}

/** Neutraler, standardnaher Datensatz (anlehnend an Felder für DANTE/nfdi4objects). */
export function toCatalogRecord(row) {
  return {
    inventoryNumber: row.inventory_number,
    site: row.site_name,
    context: row.context,
    objectType: row.find_type,
    category: row.find_category,
    period: row.epoch,
    material: row.material,
    date: row.find_date,
    condition: row.condition,
    status: row.status,
    dimensions_mm: {
      length: row.length_mm ?? null,
      width: row.width_mm ?? null,
      height: row.height_mm ?? null,
    },
    weight_g: row.weight_g ?? null,
    coordinates:
      row.latitude != null && row.longitude != null
        ? { lat: Number(row.latitude), lng: Number(row.longitude) }
        : null,
    interpretation: row.interpretation,
    color: row.color,
    surface: row.surface,
  };
}

export function buildCatalogExport(rows) {
  return {
    catalog: 'ARDOC – Öffentlicher Fundkatalog',
    generator: 'ARDOC',
    schema: 'ardoc-catalog/1.0',
    license: 'Bitte Nutzungsbedingungen der jeweiligen Grabung beachten',
    exportedAt: new Date().toISOString(),
    count: rows.length,
    finds: rows.map(toCatalogRecord),
  };
}

/** Löst im Browser einen JSON-Download des Katalogs aus. */
export function downloadCatalogJson(rows) {
  const blob = new Blob([JSON.stringify(buildCatalogExport(rows), null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ardoc-fundkatalog-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
