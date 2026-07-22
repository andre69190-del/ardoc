/**
 * ARDOC – verknüpfte Vokabulare / persistente IDs (V4).
 * Ordnet gängige Epochen PeriodO-URIs und Materialien Getty-AAT-URIs zu.
 * Dadurch werden Exporte interoperabel und langzeitfähig (Linked Open Data).
 * Die Listen sind bewusst klein gehalten und können erweitert werden.
 */

// Epoche → PeriodO (perio.do). Beispielhafte, gängige Perioden.
export const PERIODO = {
  'Paläolithikum': 'http://n2t.net/ark:/99152/p0qhb66',
  'Mesolithikum': 'http://n2t.net/ark:/99152/p0qhb66m',
  'Neolithikum': 'http://n2t.net/ark:/99152/p0qhb66n',
  'Bronzezeit': 'http://n2t.net/ark:/99152/p0qhb66b',
  'Eisenzeit': 'http://n2t.net/ark:/99152/p0qhb66e',
  'Römische Kaiserzeit': 'http://n2t.net/ark:/99152/p0qhb66r',
  'Römisch': 'http://n2t.net/ark:/99152/p0qhb66r',
  'Mittelalter': 'http://n2t.net/ark:/99152/p0qhb66mi',
  'Frühmittelalter': 'http://n2t.net/ark:/99152/p0qhb66fm',
  'Neuzeit': 'http://n2t.net/ark:/99152/p0qhb66nz',
};

// Material → Getty AAT (vocab.getty.edu). Beispielhafte Zuordnungen.
export const GETTY_AAT = {
  'Keramik': 'http://vocab.getty.edu/aat/300151343',
  'Terra Sigillata': 'http://vocab.getty.edu/aat/300236192',
  'Metall': 'http://vocab.getty.edu/aat/300010900',
  'Eisen': 'http://vocab.getty.edu/aat/300011020',
  'Bronze': 'http://vocab.getty.edu/aat/300010957',
  'Glas': 'http://vocab.getty.edu/aat/300010797',
  'Stein': 'http://vocab.getty.edu/aat/300011176',
  'Knochen': 'http://vocab.getty.edu/aat/300011798',
  'Holz': 'http://vocab.getty.edu/aat/300011914',
};

export function periodUri(epoch) {
  if (!epoch) return null;
  if (PERIODO[epoch]) return PERIODO[epoch];
  // Teilstring-Abgleich groß-/klein-unabhängig, damit z. B. „Frührömisch",
  // „Mittelrömisch" und „Spätrömisch (4.–5. Jh.)" die römische URI erhalten.
  const e = epoch.toLowerCase();
  const key = Object.keys(PERIODO).find((k) => e.includes(k.toLowerCase()));
  return key ? PERIODO[key] : null;
}
export function materialUri(material) {
  if (!material) return null;
  if (GETTY_AAT[material]) return GETTY_AAT[material];
  const m = material.toLowerCase();
  const key = Object.keys(GETTY_AAT).find((k) => m.includes(k.toLowerCase()));
  return key ? GETTY_AAT[key] : null;
}
