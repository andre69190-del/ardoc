/**
 * ARDOC – Konstanten / Dropdown-Optionen
 * Basierend auf Expertenbefragungen (20+ Archäolog:innen)
 * und den Richtlinien des LAD Baden-Württemberg.
 *
 * Referenzen:
 *   - LAD BW: https://www.denkmalpflege-bw.de/.../richtlinie_bw.pdf
 *   - Zentrales Fundarchiv: https://www.alm-fundarchiv.de/anlieferung
 *   - DANTE / nfdi4objects: https://www.nfdi4objects.net/portal/services/dante/
 */

// ── Fundtypen (Grundkategorien) ─────────────────────
export const FIND_TYPES = [
  'Keramik',
  'Metall',
  'Knochen',
  'Stein',
  'Glas',
  'Baumaterial',
  'Organisch',
  'Sonstiges',
];

// ── Fundgattungen (Profi-Modus, nach LAD-BW) ────────
// Granularer als FIND_TYPES, orientiert an kontrolliertem Vokabular
export const FIND_CATEGORIES = [
  'Gefäßkeramik',
  'Baukeramik',
  'Technische Keramik',
  'Schmuck/Tracht',
  'Waffen/Gerät',
  'Werkzeug',
  'Münze',
  'Baumaterial',
  'Nahrungsrest',
  'Tierrest',
  'Menschlicher Rest',
  'Schlacke/Produktionsabfall',
  'Architekturrest',
  'Schriftträger',
  'Figürliche Plastik',
  'Sonstiges',
];

// ── Materialien je Fundtyp ──────────────────────────
export const MATERIALS = {
  Keramik: [
    'Terra Sigillata',
    'Grauware',
    'Irdenware',
    'Steinzeug',
    'Fayence',
    'Porzellan',
    'Handgemacht',
    'Scheibengedreht',
    'Ofenkeramik/Kachel',
    'Sonstiges',
  ],
  Metall: [
    'Bronze',
    'Eisen',
    'Kupfer',
    'Kupferlegierung',
    'Gold',
    'Silber',
    'Blei',
    'Zinn',
    'Zink',
    'Sonstiges',
  ],
  Knochen: [
    'Tierknochen',
    'Menschenknochen',
    'Geweih',
    'Elfenbein',
    'Horn',
    'Zahn',
    'Muschel/Schnecke',
    'Sonstiges',
  ],
  Stein: [
    'Feuerstein/Silex',
    'Obsidian',
    'Sandstein',
    'Kalkstein',
    'Granit',
    'Marmor',
    'Schiefer',
    'Basalt',
    'Tuff',
    'Quarzit',
    'Sonstiges',
  ],
  Glas: [
    'Römisches Glas',
    'Mittelalterliches Glas',
    'Fensterglas',
    'Perle',
    'Glasur',
    'Neuzeitliches Glas',
    'Sonstiges',
  ],
  Baumaterial: [
    'Ziegel',
    'Dachziegel',
    'Fliese/Platte',
    'Mörtel',
    'Putz/Stuck',
    'Naturstein (verbaut)',
    'Sonstiges',
  ],
  Organisch: [
    'Holz',
    'Leder',
    'Textil',
    'Harz/Pech',
    'Bernstein',
    'Samen/Frucht',
    'Holzkohle',
    'Sonstiges',
  ],
  Sonstiges: [
    'Schlacke',
    'Erdprobe',
    'Gemischt',
    'Unbestimmt',
    'Sonstiges',
  ],
};

// ── Epochen / Datierungen (nach LAD-BW) ─────────────
export const EPOCHS = [
  'Paläolithikum',
  'Mesolithikum',
  'Neolithikum',
  'Frühneolithikum (Bandkeramik)',
  'Mittelneolithikum',
  'Jungneolithikum',
  'Endneolithikum',
  'Bronzezeit',
  'Frühe Bronzezeit',
  'Mittlere Bronzezeit',
  'Späte Bronzezeit / Urnenfelderzeit',
  'Hallstattzeit',
  'Latènezeit',
  'Römische Kaiserzeit',
  'Frührömisch (1. Jh.)',
  'Mittelrömisch (2.–3. Jh.)',
  'Spätrömisch (4.–5. Jh.)',
  'Frühmittelalter / Merowingerzeit',
  'Karolingerzeit',
  'Hochmittelalter',
  'Spätmittelalter',
  'Neuzeit',
  'Frühe Neuzeit (16.–17. Jh.)',
  'Moderne (18.–20. Jh.)',
  'Unbestimmt',
];

// ── Befundtypen (Profi-Modus) ───────────────────────
export const CONTEXT_TYPES = [
  'Grube',
  'Pfostenloch',
  'Graben',
  'Mauer',
  'Fußboden/Estrich',
  'Brandschicht',
  'Verfüllung',
  'Planum',
  'Schicht',
  'Grab',
  'Brunnen',
  'Ofen/Herd',
  'Streufund',
  'Sonstiges',
];

// ── Erhaltungszustände ──────────────────────────────
export const CONDITIONS = [
  'Vollständig',
  'Gut erhalten',
  'Fragmentiert',
  'Stark beschädigt',
];

// ── Fund-Status-Workflow ────────────────────────────
export const STATUSES = [
  'Erfasst',
  'Gewaschen',
  'Beschriftet',
  'Inventarisiert',
  'Publiziert',
];

// Statusfarben (Tailwind-Klassen)
export const STATUS_COLORS = {
  Erfasst:        { bg: 'bg-info-50',        text: 'text-info-500',       dot: 'bg-info' },
  Gewaschen:      { bg: 'bg-bernstein-50',   text: 'text-bernstein-600',  dot: 'bg-bernstein' },
  Beschriftet:    { bg: 'bg-sand-100',        text: 'text-waldboden',      dot: 'bg-waldboden' },
  Inventarisiert: { bg: 'bg-success-50',      text: 'text-success-500',    dot: 'bg-success' },
  Publiziert:     { bg: 'bg-terracotta-50',   text: 'text-terracotta-600', dot: 'bg-terracotta' },
};

// ── Farben (Beschreibung des Fundes) ────────────────
export const COLORS = [
  'weiß',
  'cremefarben',
  'gelblich',
  'orange',
  'rötlich-braun',
  'braun',
  'dunkelbraun',
  'schwarz',
  'grau',
  'grünlich',
  'bläulich',
  'transparent',
  'mehrfarbig',
];

// ── Oberflächen ─────────────────────────────────────
export const SURFACES = [
  'glatt',
  'rau',
  'geglättet',
  'poliert',
  'verwittert',
  'korrodiert',
  'bemalt',
  'glasiert',
  'verziert',
  'geritzt',
  'gestempelt',
];

// ── Munsell-Bodenfarben (häufige Werte; Freitext für exakte Codes erlaubt) ──
// Format: "Hue Value/Chroma (Klartext)". Orientiert an der Munsell Soil Color Chart.
export const MUNSELL_SOILS = [
  '10YR 8/1 (weiß)',
  '10YR 7/2 (hellgrau)',
  '10YR 6/2 (hellbraungrau)',
  '10YR 5/2 (graubraun)',
  '10YR 5/3 (braun)',
  '10YR 4/3 (dunkelbraun)',
  '10YR 4/2 (dunkelgraubraun)',
  '10YR 3/2 (sehr dunkelgraubraun)',
  '10YR 3/1 (sehr dunkelgrau)',
  '10YR 2/1 (schwarz)',
  '7.5YR 5/4 (braun)',
  '7.5YR 4/4 (dunkelbraun)',
  '7.5YR 4/6 (kräftiges Braun)',
  '5YR 5/6 (gelblichrot)',
  '5YR 4/4 (rötlichbraun)',
  '5YR 4/6 (gelblichrot)',
  '2.5YR 4/6 (rot)',
  '2.5YR 3/6 (dunkelrot)',
  '2.5Y 6/3 (hellgelblichbraun)',
  '2.5Y 5/2 (graubraun)',
  'GLEY1 4/N (dunkelgrau, reduziert)',
];

// ── Wetter (Tagebuch) ───────────────────────────────
export const WEATHER_OPTIONS = [
  { value: 'sun',    label: 'Sonnig',    emoji: '☀️' },
  { value: 'cloudy', label: 'Bewölkt',   emoji: '⛅' },
  { value: 'rain',   label: 'Regen',     emoji: '🌧️' },
  { value: 'cold',   label: 'Kalt',      emoji: '🥶' },
  { value: 'hot',    label: 'Heiß',      emoji: '🥵' },
];

// ── Foto-Labels ─────────────────────────────────────
export const PHOTO_LABELS = [
  'Vorderseite',
  'Rückseite',
  'Seitenansicht links',
  'Seitenansicht rechts',
  'Detail',
  'Profil/Schnitt',
  'Fundlage (in situ)',
  'Mit Maßstab',
];

// ── Fundtyp-Icons (Lucide icon names) ───────────────
export const FIND_TYPE_ICONS = {
  Keramik:     'CupSoda',
  Metall:      'Sword',
  Knochen:     'Bone',
  Stein:       'Mountain',
  Glas:        'GlassWater',
  Baumaterial: 'Landmark',
  Organisch:   'Leaf',
  Sonstiges:   'HelpCircle',
};

// ── Profi-Modus Einstellung ─────────────────────────
export const SETTINGS_KEY_PROFI = 'ardoc-profi-mode';

export function isProfiMode() {
  try {
    return localStorage.getItem(SETTINGS_KEY_PROFI) === 'true';
  } catch {
    return false;
  }
}

export function setProfiMode(value) {
  try {
    localStorage.setItem(SETTINGS_KEY_PROFI, String(value));
  } catch {}
}
