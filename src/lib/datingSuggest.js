/**
 * ARDOC – Regelbasierter Datierungsvorschlag.
 *
 * Bewusst KEINE „echte" KI, sondern transparente Regeln: bestimmte
 * Materialien/Fundtypen sind für eine Epoche charakteristisch. Der Vorschlag
 * ist nur eine HILFE – Fachleute bestätigen oder verwerfen ihn. Die Werte
 * entsprechen den kontrollierten Epochen-Vokabularen (utils/constants EPOCHS).
 */

// Material → charakteristische Epoche (stärkstes Signal). Nur fachlich
// einigermaßen eindeutige Materialien – bewusst konservativ.
const MATERIAL_EPOCH = {
  // Keramik
  'Terra Sigillata': 'Römische Kaiserzeit',
  'Grauware': 'Hochmittelalter',
  'Irdenware': 'Spätmittelalter',
  'Steinzeug': 'Spätmittelalter',
  'Ofenkeramik/Kachel': 'Neuzeit',
  'Fayence': 'Neuzeit',
  'Porzellan': 'Neuzeit',
  // Metall
  'Bronze': 'Bronzezeit',
  // Stein
  'Feuerstein/Silex': 'Neolithikum',
  'Obsidian': 'Neolithikum',
  // Glas
  'Römisches Glas': 'Römische Kaiserzeit',
  'Mittelalterliches Glas': 'Hochmittelalter',
  'Neuzeitliches Glas': 'Neuzeit',
};

// Fundgattung → Epoche (schwächeres Signal, nur wenn Material nichts ergibt)
const CATEGORY_EPOCH = {
  'Figürliche Plastik': 'Römische Kaiserzeit',
};

// Fundtyp → Epoche (schwächstes Signal, sehr selektiv)
const FINDTYPE_EPOCH = {
  // bewusst leer gelassen – Fundtypen sind meist epochenübergreifend.
};

/**
 * Liefert einen Vorschlag { epoch, reason } oder null.
 * @param {Object} find  – { material, findType, findCategory }
 * @param {Array}  finds – optionale Fundliste derselben Grabung für den Häufigkeits-Prior
 * @param {string} siteName – aktueller Grabungsname (für den Prior)
 */
export function suggestEpoch(find, finds = [], siteName = '') {
  const byMaterial = find?.material && MATERIAL_EPOCH[find.material];
  if (byMaterial) return { epoch: byMaterial, reason: 'material' };

  const byCategory = find?.findCategory && CATEGORY_EPOCH[find.findCategory];
  if (byCategory) return { epoch: byCategory, reason: 'category' };

  const byType = find?.findType && FINDTYPE_EPOCH[find.findType];
  if (byType) return { epoch: byType, reason: 'category' };

  // Häufigkeits-Prior: dominierende Epoche derselben Grabung
  if (siteName && Array.isArray(finds) && finds.length) {
    const counts = {};
    for (const f of finds) {
      if (f.siteName === siteName && f.epoch) counts[f.epoch] = (counts[f.epoch] || 0) + 1;
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] >= 2) return { epoch: top[0], reason: 'site' };
  }

  return null;
}

/**
 * Optionale KI-Verfeinerung am Desktop (Chrome Built-in AI / Gemini Nano).
 * Liefert einen Epochen-Vorschlag aus den vorhandenen Merkmalen oder null.
 * Wird nur aufgerufen, wenn die On-Device-KI verfügbar ist.
 */
export async function suggestEpochAI(find, lang = 'de') {
  const { isAiAvailable, promptText } = await import('./aiAssistant');
  if (!isAiAvailable()) return null;
  const merkmale = [
    find?.findType && `Fundtyp: ${find.findType}`,
    find?.material && `Material: ${find.material}`,
    find?.findCategory && `Gattung: ${find.findCategory}`,
    find?.surface && `Oberfläche: ${find.surface}`,
    find?.interpretation && `Notiz: ${find.interpretation}`,
  ].filter(Boolean).join('; ');
  if (!merkmale) return null;
  const prompt = lang === 'en'
    ? `Given these features of an archaeological find, name only the single most likely epoch as a short label (no explanation): ${merkmale}`
    : `Nenne anhand dieser Merkmale eines archäologischen Fundes nur die wahrscheinlichste Epoche als kurzes Schlagwort (ohne Erklärung): ${merkmale}`;
  try {
    const out = await promptText(prompt, lang);
    // Erste Zeile, gekürzt – das Modell soll ein Schlagwort liefern.
    const epoch = (out || '').split('\n')[0].replace(/^[-•\s]+/, '').trim().slice(0, 60);
    return epoch ? { epoch, reason: 'ai' } : null;
  } catch {
    return null;
  }
}
