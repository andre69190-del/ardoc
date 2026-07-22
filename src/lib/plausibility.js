/**
 * ARDOC – Plausibilitäts-/Vollständigkeits-Check (nur Hinweise, keine Auto-Korrektur).
 *
 * checkFind(find, lang) liefert eine Liste von Hinweisen { level, text }:
 *   level: 'error' (klarer Widerspruch) | 'warn' (fehlt/prüfen) | 'info' (Empfehlung).
 * Rein regelbasiert und offline – die Hinweise sind Vorschläge zum Prüfen.
 */

// grobe Epochen-Obergrenze (Jahr, negativ = v. Chr.) für Materialprüfungen
const EPOCH_END = {
  'Paläolithikum': -10000, 'Mesolithikum': -5500, 'Neolithikum': -2200,
  'Frühneolithikum (Bandkeramik)': -4900, 'Mittelneolithikum': -4400,
  'Jungneolithikum': -2800, 'Endneolithikum': -2200, 'Bronzezeit': -800,
  'Frühe Bronzezeit': -1600, 'Mittlere Bronzezeit': -1300,
  'Späte Bronzezeit / Urnenfelderzeit': -800, 'Hallstattzeit': -450,
  'Latènezeit': -15, 'Römische Kaiserzeit': 476, 'Frührömisch (1. Jh.)': 100,
  'Mittelrömisch (2.–3. Jh.)': 300, 'Spätrömisch (4.–5. Jh.)': 500,
  'Frühmittelalter / Merowingerzeit': 750, 'Karolingerzeit': 900,
  'Hochmittelalter': 1250, 'Spätmittelalter': 1500, 'Neuzeit': 2000,
  'Frühe Neuzeit (16.–17. Jh.)': 1700, 'Moderne (18.–20. Jh.)': 2000,
};
const EPOCH_START = {
  'Bronzezeit': -2200, 'Frühe Bronzezeit': -2200, 'Hallstattzeit': -800,
  'Römische Kaiserzeit': -15, 'Frühmittelalter / Merowingerzeit': 476,
};

const L = (lang) => (lang === 'en' ? 'en' : 'de');
const M = {
  de: {
    invMissing: 'Keine Inventarnummer vergeben.',
    typeMissing: 'Kein Fundtyp gewählt.',
    matMissing: 'Kein Material angegeben.',
    coordMissing: 'Keine Koordinaten erfasst (Mess-Methode wählen oder einmessen).',
    crsMissing: 'Mess-Methode gesetzt, aber kein Koordinatensystem (CRS) angegeben.',
    accPoor: (a) => `GPS-Genauigkeit ±${a} m ist grob – für Feinmessung Tachymeter/RTK erwägen.`,
    photoMissing: 'Kein Foto vorhanden – mit Maßstab/Nordpfeil empfohlen.',
    condMissing: 'Keine Erhaltungsangabe.',
    epochMissing: 'Keine Datierung/Epoche angegeben.',
    metalEarly: (m, e) => `Material „${m}" passt zeitlich kaum zur Epoche „${e}" – bitte prüfen.`,
    plasticOld: (e) => `Kunststoff in „${e}" ist sehr ungewöhnlich – Datierung oder Material prüfen.`,
    weightNoCount: 'Gewicht erfasst, aber keine Stückzahl – bei Mengenfunden Anzahl ergänzen.',
    ok: 'Keine Auffälligkeiten – Datensatz wirkt vollständig.',
  },
  en: {
    invMissing: 'No inventory number assigned.',
    typeMissing: 'No find type selected.',
    matMissing: 'No material given.',
    coordMissing: 'No coordinates recorded (choose a method or measure).',
    crsMissing: 'Measurement method set but no coordinate system (CRS) given.',
    accPoor: (a) => `GPS accuracy ±${a} m is coarse – consider total station/RTK for fine measurement.`,
    photoMissing: 'No photo – one with scale/north arrow is recommended.',
    condMissing: 'No condition stated.',
    epochMissing: 'No dating/period given.',
    metalEarly: (m, e) => `Material “${m}” hardly fits period “${e}” chronologically – please check.`,
    plasticOld: (e) => `Plastic in “${e}” is highly unusual – check dating or material.`,
    weightNoCount: 'Weight recorded but no count – add quantity for bulk finds.',
    ok: 'No issues found – the record looks complete.',
  },
};

function lc(s) { return String(s || '').toLowerCase(); }

export function checkFind(find = {}, lang = 'de') {
  const t = M[L(lang)];
  const out = [];
  const add = (level, text) => out.push({ level, text });

  if (!find.inventoryNumber) add('warn', t.invMissing);
  if (!find.findType) add('info', t.typeMissing);
  if (!find.material) add('info', t.matMissing);
  if (!find.condition) add('info', t.condMissing);

  const epoch = find.epoch || find.dating || find.period;
  if (!epoch) add('info', t.epochMissing);

  const hasCoord = (find.latitude != null && find.longitude != null);
  const method = find.coordMethod || '';
  if (!hasCoord && method !== 'local-grid') add('warn', t.coordMissing);
  if (method && method !== 'phone-gps' && method !== 'photo-exif' && method !== 'local-grid' && !find.coordCrs) add('info', t.crsMissing);
  if (typeof find.gpsAccuracy === 'number' && find.gpsAccuracy > 15) add('info', t.accPoor(find.gpsAccuracy));

  if (!find.photos || find.photos.length === 0) add('info', t.photoMissing);

  if ((find.weight || find.weightG) && !(find.quantity || find.count)) add('info', t.weightNoCount);

  // Material ↔ Epoche (grobe Chronologie)
  const mat = lc(find.material);
  const end = EPOCH_END[epoch];
  if (epoch && end != null) {
    const isMetal = /bronze|eisen|metall|kupfer|silber|gold/.test(mat);
    if (/eisen/.test(mat) && (EPOCH_START[epoch] ?? end) < -800) add('warn', t.metalEarly(find.material, epoch));
    else if (/bronze|kupfer/.test(mat) && end <= -2200) add('warn', t.metalEarly(find.material, epoch));
    else if (isMetal && end <= -5500) add('warn', t.metalEarly(find.material, epoch));
    if (/kunststoff|plastik|plastic|pvc/.test(mat) && end < 1900) add('error', t.plasticOld(epoch));
  }

  if (out.length === 0) add('info', t.ok);
  return out;
}
