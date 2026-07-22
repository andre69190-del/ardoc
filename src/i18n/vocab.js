/**
 * ARDOC – Vokabular-Übersetzung (DE → EN).
 *
 * Die in der Datenbank gespeicherten Fund-Werte (Fundtyp, Material, Epoche …)
 * bleiben unverändert deutsch – das ist das kontrollierte Vokabular und sorgt
 * dafür, dass bereits erfasste Funde und der Datenabgleich konsistent bleiben.
 * Diese Map liefert nur die ANZEIGE in englischer Oberfläche.
 */
export const VOCAB_EN = {
  // Fundtypen
  'Keramik': 'Pottery', 'Metall': 'Metal', 'Knochen': 'Bone', 'Stein': 'Stone',
  'Glas': 'Glass', 'Baumaterial': 'Building material', 'Organisch': 'Organic',
  'Sonstiges': 'Other', 'Unbestimmt': 'Indeterminate', 'Gemischt': 'Mixed',
  // Fundgattungen
  'Gefäßkeramik': 'Vessel pottery', 'Baukeramik': 'Building ceramics',
  'Technische Keramik': 'Technical ceramics', 'Schmuck/Tracht': 'Jewellery/costume',
  'Waffen/Gerät': 'Weapons/implements', 'Werkzeug': 'Tool', 'Münze': 'Coin',
  'Nahrungsrest': 'Food remains', 'Tierrest': 'Animal remains',
  'Menschlicher Rest': 'Human remains', 'Schlacke/Produktionsabfall': 'Slag/production waste',
  'Architekturrest': 'Architectural fragment', 'Schriftträger': 'Inscribed object',
  'Figürliche Plastik': 'Figural sculpture',
  // Materialien – Keramik
  'Terra Sigillata': 'Terra sigillata', 'Grauware': 'Greyware', 'Irdenware': 'Earthenware',
  'Steinzeug': 'Stoneware', 'Fayence': 'Faience', 'Porzellan': 'Porcelain',
  'Handgemacht': 'Handmade', 'Scheibengedreht': 'Wheel-thrown', 'Ofenkeramik/Kachel': 'Stove ceramic/tile',
  // Materialien – Metall
  'Bronze': 'Bronze', 'Eisen': 'Iron', 'Kupfer': 'Copper', 'Kupferlegierung': 'Copper alloy',
  'Gold': 'Gold', 'Silber': 'Silver', 'Blei': 'Lead', 'Zinn': 'Tin', 'Zink': 'Zinc',
  // Materialien – Knochen
  'Tierknochen': 'Animal bone', 'Menschenknochen': 'Human bone', 'Geweih': 'Antler',
  'Elfenbein': 'Ivory', 'Horn': 'Horn', 'Zahn': 'Tooth', 'Muschel/Schnecke': 'Shell/snail',
  // Materialien – Stein
  'Feuerstein/Silex': 'Flint/silex', 'Obsidian': 'Obsidian', 'Sandstein': 'Sandstone',
  'Kalkstein': 'Limestone', 'Granit': 'Granite', 'Marmor': 'Marble', 'Schiefer': 'Slate',
  'Basalt': 'Basalt', 'Tuff': 'Tuff', 'Quarzit': 'Quartzite',
  // Materialien – Glas
  'Römisches Glas': 'Roman glass', 'Mittelalterliches Glas': 'Medieval glass',
  'Fensterglas': 'Window glass', 'Perle': 'Bead', 'Glasur': 'Glaze', 'Neuzeitliches Glas': 'Modern glass',
  // Materialien – Baumaterial
  'Ziegel': 'Brick', 'Dachziegel': 'Roof tile', 'Fliese/Platte': 'Tile/slab', 'Mörtel': 'Mortar',
  'Putz/Stuck': 'Plaster/stucco', 'Naturstein (verbaut)': 'Natural stone (built-in)',
  // Materialien – Organisch
  'Holz': 'Wood', 'Leder': 'Leather', 'Textil': 'Textile', 'Harz/Pech': 'Resin/pitch',
  'Bernstein': 'Amber', 'Samen/Frucht': 'Seed/fruit', 'Holzkohle': 'Charcoal',
  // Materialien – Sonstiges
  'Schlacke': 'Slag', 'Erdprobe': 'Soil sample',
  // Epochen
  'Paläolithikum': 'Palaeolithic', 'Mesolithikum': 'Mesolithic', 'Neolithikum': 'Neolithic',
  'Frühneolithikum (Bandkeramik)': 'Early Neolithic (LBK)', 'Mittelneolithikum': 'Middle Neolithic',
  'Jungneolithikum': 'Late Neolithic', 'Endneolithikum': 'Final Neolithic', 'Bronzezeit': 'Bronze Age',
  'Frühe Bronzezeit': 'Early Bronze Age', 'Mittlere Bronzezeit': 'Middle Bronze Age',
  'Späte Bronzezeit / Urnenfelderzeit': 'Late Bronze Age / Urnfield', 'Hallstattzeit': 'Hallstatt period',
  'Latènezeit': 'La Tène period', 'Römische Kaiserzeit': 'Roman Imperial period',
  'Frührömisch (1. Jh.)': 'Early Roman (1st c.)', 'Mittelrömisch (2.–3. Jh.)': 'Middle Roman (2nd–3rd c.)',
  'Spätrömisch (4.–5. Jh.)': 'Late Roman (4th–5th c.)',
  'Frühmittelalter / Merowingerzeit': 'Early Middle Ages / Merovingian', 'Karolingerzeit': 'Carolingian period',
  'Hochmittelalter': 'High Middle Ages', 'Spätmittelalter': 'Late Middle Ages', 'Neuzeit': 'Modern period',
  'Frühe Neuzeit (16.–17. Jh.)': 'Early Modern (16th–17th c.)', 'Moderne (18.–20. Jh.)': 'Modern era (18th–20th c.)',
  // Befundtypen
  'Grube': 'Pit', 'Pfostenloch': 'Posthole', 'Graben': 'Ditch', 'Mauer': 'Wall',
  'Fußboden/Estrich': 'Floor/screed', 'Brandschicht': 'Burnt layer', 'Verfüllung': 'Fill',
  'Planum': 'Plan/spit', 'Schicht': 'Layer', 'Grab': 'Grave', 'Brunnen': 'Well',
  'Ofen/Herd': 'Oven/hearth', 'Streufund': 'Stray find',
  // Erhaltungszustände
  'Vollständig': 'Complete', 'Gut erhalten': 'Well preserved', 'Fragmentiert': 'Fragmented',
  'Stark beschädigt': 'Heavily damaged',
  // Status-Workflow
  'Erfasst': 'Recorded', 'Gewaschen': 'Washed', 'Beschriftet': 'Labelled',
  'Inventarisiert': 'Inventoried', 'Publiziert': 'Published',
  // Farben
  'weiß': 'white', 'cremefarben': 'cream', 'gelblich': 'yellowish', 'orange': 'orange',
  'rötlich-braun': 'reddish-brown', 'braun': 'brown', 'dunkelbraun': 'dark brown',
  'schwarz': 'black', 'grau': 'grey', 'grünlich': 'greenish', 'bläulich': 'bluish',
  'transparent': 'transparent', 'mehrfarbig': 'multicoloured',
  // Oberflächen
  'glatt': 'smooth', 'rau': 'rough', 'geglättet': 'smoothed', 'poliert': 'polished',
  'verwittert': 'weathered', 'korrodiert': 'corroded', 'bemalt': 'painted', 'glasiert': 'glazed',
  'verziert': 'decorated', 'geritzt': 'incised', 'gestempelt': 'stamped',
  // Foto-Labels
  'Vorderseite': 'Front', 'Rückseite': 'Back', 'Seitenansicht links': 'Side view (left)',
  'Seitenansicht rechts': 'Side view (right)', 'Detail': 'Detail', 'Profil/Schnitt': 'Profile/section',
  'Fundlage (in situ)': 'Find position (in situ)', 'Mit Maßstab': 'With scale',
  'Skizze / Profil': 'Sketch / section',
  // Wetter (Tagebuch)
  'Sonnig': 'Sunny', 'Bewölkt': 'Cloudy', 'Regen': 'Rain', 'Kalt': 'Cold', 'Heiß': 'Hot',
  // Stimmung (Tagebuch)
  'Frustriert': 'Frustrated', 'Nicht so gut': 'Not great', 'Geht so': 'OK', 'Gut': 'Good',
  'Sehr gut': 'Very good', 'Fantastisch': 'Fantastic',
};

/** Übersetzt einen gespeicherten Vokabular-Wert für die Anzeige. */
export function translateVocab(value, lang) {
  if (lang !== 'en' || value == null || value === '') return value;
  return VOCAB_EN[value] ?? value;
}
