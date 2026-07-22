/**
 * ARDOC – Online-Parallelen / Vergleichsstücke (nur Vorschlag, prüfpflichtig).
 *
 * Erzeugt aus einem Fund Such-Links in öffentliche, seriöse Sammlungen/Portale.
 * ARDOC ruft die Ergebnisse NICHT automatisch ab und übernimmt nichts selbst –
 * der/die Bearbeiter:in öffnet den Link, prüft die Treffer und verknüpft passende
 * Parallelen manuell. So werden KI-/Such-Halluzinationen vermieden: jede Parallele
 * ist eine echte, geprüfte Quelle.
 */

function termsFor(find) {
  const parts = [find.findType, find.material, find.epoch || find.dating || find.period]
    .map((s) => (s || '').toString().trim())
    .filter(Boolean);
  // Duplikate raus, max. 4 Begriffe
  return [...new Set(parts)].slice(0, 4);
}

const SOURCES = [
  { key: 'pas', label: 'Portable Antiquities Scheme (UK)',
    url: (q) => `https://finds.org.uk/database/search/results/q/${encodeURIComponent(q)}` },
  { key: 'europeana', label: 'Europeana',
    url: (q) => `https://www.europeana.eu/de/search?query=${encodeURIComponent(q)}` },
  { key: 'arachne', label: 'iDAI.objects / Arachne (DAI)',
    url: (q) => `https://arachne.dainst.org/search?q=${encodeURIComponent(q)}` },
  { key: 'ariadne', label: 'ARIADNE Portal',
    url: (q) => `https://portal.ariadne-infrastructure.eu/search?q=${encodeURIComponent(q)}` },
  { key: 'wikidata', label: 'Wikidata',
    url: (q) => `https://www.wikidata.org/w/index.php?search=${encodeURIComponent(q)}` },
];

/** Liste von { key, label, url, query } – Such-Links zum manuellen Prüfen. */
export function buildComparandaLinks(find = {}) {
  const terms = termsFor(find);
  if (terms.length === 0) return [];
  const q = terms.join(' ');
  return SOURCES.map((s) => ({ key: s.key, label: s.label, url: s.url(q), query: q }));
}

/**
 * Optionaler KI-Schritt: schlägt Vergleichsbegriffe/Typbezeichnungen vor (z. B.
 * Formtyp), die die Suche schärfen. Nutzt nur die opt-in Cloud-KI, wenn aktiv.
 * Liefert reinen Vorschlagstext mit Hinweis – niemals als Beleg verwenden.
 */
export async function suggestComparandaTerms(find = {}, lang = 'de') {
  try {
    const { isAnyAiAvailable, generateText } = await import('./cloudAi');
    if (!isAnyAiAvailable || !isAnyAiAvailable()) return null;
    const terms = termsFor(find).join(', ');
    if (!terms) return null;
    const prompt = lang === 'en'
      ? `Archaeological find described as: ${terms}. Suggest up to 5 precise comparison/typology search terms (e.g. form types, ware names) to find parallels in public collections. Return a short comma-separated list only. Do NOT invent citations or specific objects.`
      : `Archäologischer Fund, beschrieben als: ${terms}. Schlage bis zu 5 präzise Vergleichs-/Typologie-Suchbegriffe vor (z. B. Formtypen, Warenarten), um Parallelen in öffentlichen Sammlungen zu finden. Gib nur eine kurze, kommagetrennte Liste zurück. Erfinde KEINE Zitate oder konkrete Objekte.`;
    const txt = await generateText(prompt, lang);
    return (txt || '').trim() || null;
  } catch {
    return null;
  }
}
