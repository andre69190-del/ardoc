/**
 * ARDOC – Abgleich mit offenen Forschungsdatenbanken (Linked Open Data).
 * Aktuell: iDAI.chronontology (Epochen/Perioden des Deutschen Archäologischen
 * Instituts). Liefert normierte Begriffe, Zeitspannen und stabile Links –
 * als Referenz/Vergleich, ohne Daten zu übertragen (nur Lesezugriff).
 */

const CHRONONTOLOGY_API = 'https://chronontology.dainst.org/data/period';
const CHRONONTOLOGY_WEB = 'https://chronontology.dainst.org/period/';

/** Wandelt die Chronontology-JSON-Antwort in unsere kompakte Form um (reine Funktion, testbar). */
export function parsePeriods(json) {
  return ((json && json.results) || []).map((r) => {
    const rs = r.resource || {};
    const ts = (rs.hasTimespan && rs.hasTimespan[0]) || null;
    const regions = (rs.regions || []).map((x) => x.de || x.en).filter(Boolean);
    return {
      id: rs.id,
      nameDe: (rs.names && rs.names.de && rs.names.de[0]) || null,
      nameEn: (rs.names && rs.names.en && rs.names.en[0]) || null,
      timespan: (ts && ts.timeOriginal)
        || (ts && ts.begin && ts.begin.at && ts.end && ts.end.at ? `${ts.begin.at} … ${ts.end.at}` : null),
      region: regions[0] || null,
      url: rs.id ? `${CHRONONTOLOGY_WEB}${rs.id}` : null,
    };
  });
}

/** Sucht Perioden zu einem Begriff (z.B. Epoche eines Fundes). */
export async function searchPeriods(query, { signal } = {}) {
  const q = (query || '').trim();
  if (!q) return [];
  const url = `${CHRONONTOLOGY_API}?q=${encodeURIComponent(q)}&size=5`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Chronontology HTTP ${res.status}`);
  return parsePeriods(await res.json());
}
