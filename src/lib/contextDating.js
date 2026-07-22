/**
 * ARDOC – Befund-Datierungsvorschlag aus dem Fundspektrum (nur Vorschlag).
 *
 * Aus den datierten Funden eines Befunds wird ein Datierungsbereich abgeleitet:
 *  - span   = [min Anfang, max Ende] aller datierten Funde (Gesamtspanne)
 *  - tpq    = spätester Anfang (terminus post quem: der Befund ist nicht älter
 *             als der jüngste enthaltene Fund)
 *  - taq    = spätestes Ende der Funde (schwacher Hinweis, nur Orientierung)
 * Ergebnis ist ein Vorschlag, der bestätigt werden muss – Funde können verlagert,
 * intrusiv oder Altstücke sein.
 */

// Epoche → [vonJahr, bisJahr]; negativ = v. Chr. (grob, nach LAD-BW-Konvention)
export const EPOCH_RANGES = {
  'Paläolithikum': [-1000000, -10000], 'Mesolithikum': [-9600, -5500],
  'Neolithikum': [-5500, -2200], 'Frühneolithikum (Bandkeramik)': [-5500, -4900],
  'Mittelneolithikum': [-4900, -4400], 'Jungneolithikum': [-4400, -2800],
  'Endneolithikum': [-2800, -2200], 'Bronzezeit': [-2200, -800],
  'Frühe Bronzezeit': [-2200, -1600], 'Mittlere Bronzezeit': [-1600, -1300],
  'Späte Bronzezeit / Urnenfelderzeit': [-1300, -800], 'Hallstattzeit': [-800, -450],
  'Latènezeit': [-450, -15], 'Römische Kaiserzeit': [-15, 476],
  'Frührömisch (1. Jh.)': [1, 100], 'Mittelrömisch (2.–3. Jh.)': [100, 300],
  'Spätrömisch (4.–5. Jh.)': [300, 500], 'Frühmittelalter / Merowingerzeit': [476, 750],
  'Karolingerzeit': [750, 900], 'Hochmittelalter': [1000, 1250],
  'Spätmittelalter': [1250, 1500], 'Neuzeit': [1500, 2000],
  'Frühe Neuzeit (16.–17. Jh.)': [1500, 1700], 'Moderne (18.–20. Jh.)': [1700, 2000],
};

export function formatYear(y, lang = 'de') {
  if (y == null) return '?';
  const bc = lang === 'en' ? 'BC' : 'v. Chr.';
  const ad = lang === 'en' ? 'AD' : 'n. Chr.';
  return y < 0 ? `${Math.abs(y)} ${bc}` : `${y} ${ad}`;
}

function epochOf(find) { return find.epoch || find.dating || find.period || ''; }

/**
 * @param {Array} finds – Funde, die dem Befund zugeordnet sind
 * @returns null wenn nichts datierbar, sonst { span:[a,b], tpq, taq, basis:[{inv,epoch}], count }
 */
export function suggestContextDating(finds = [], lang = 'de') {
  const basis = [];
  let minStart = Infinity, maxEnd = -Infinity, latestStart = -Infinity, taq = -Infinity;
  for (const f of finds) {
    const e = epochOf(f);
    const r = EPOCH_RANGES[e];
    if (!r) continue;
    basis.push({ inv: f.inventoryNumber || f.id, epoch: e, from: r[0], to: r[1] });
    minStart = Math.min(minStart, r[0]);
    maxEnd = Math.max(maxEnd, r[1]);
    latestStart = Math.max(latestStart, r[0]);
    taq = Math.max(taq, r[1]);
  }
  if (basis.length === 0) return null;
  return {
    count: basis.length,
    span: [minStart, maxEnd],
    tpq: latestStart,
    taq: taq === maxEnd ? maxEnd : taq,
    basis,
    spanText: `${formatYear(minStart, lang)} – ${formatYear(maxEnd, lang)}`,
    tpqText: formatYear(latestStart, lang),
    taqText: formatYear(taq, lang),
  };
}
