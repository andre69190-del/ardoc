/**
 * ARDOC – KI-Berichtsassistent (Chrome Built-in AI / Gemini Nano).
 *
 * Läuft komplett ON-DEVICE im Browser (kein Cloud-Aufruf, kein API-Schlüssel,
 * keine Kosten). Funktioniert nur, wo der Browser die Prompt-API anbietet
 * (aktuell Chrome am Desktop). Überall sonst meldet isAiAvailable() false und
 * die Funktion wird in der UI ausgeblendet.
 *
 * Datenschutz: Es werden nur aggregierte, bereits lokal vorhandene Funddaten
 * an das lokale Modell übergeben – nichts verlässt das Gerät.
 */

function getLM() {
  if (typeof window === 'undefined') return null;
  // Aktuelle API (Chrome 138+): globales LanguageModel
  if (typeof window.LanguageModel !== 'undefined') return window.LanguageModel;
  // Ältere Vorschau: window.ai.languageModel
  if (window.ai && window.ai.languageModel) return window.ai.languageModel;
  return null;
}

/** Grobe Verfügbarkeitsprüfung (synchron) – für UI-Anzeige. */
export function isAiAvailable() {
  return getLM() !== null;
}

/** Detaillierter Status: 'available' | 'downloadable' | 'downloading' | 'unavailable'. */
export async function getAiStatus() {
  const lm = getLM();
  if (!lm) return 'unavailable';
  try {
    if (typeof lm.availability === 'function') return await lm.availability();
    if (typeof lm.capabilities === 'function') {
      const c = await lm.capabilities();
      // Ältere API: 'readily' | 'after-download' | 'no'
      return c.available === 'readily' ? 'available'
        : c.available === 'after-download' ? 'downloadable' : 'unavailable';
    }
  } catch { /* ignore */ }
  return 'unavailable';
}

// Erstellt eine Sitzung und gibt der Prompt-API die gewünschte Ausgabesprache an
// (vermeidet die „No output language was specified"-Warnung). Falls die Sprache
// nicht unterstützt wird, wird ohne Sprach-Hinweis erneut versucht.
async function createSession(lm, lang, onDownload) {
  const base = {
    monitor(m) {
      m.addEventListener?.('downloadprogress', (e) => {
        if (typeof e.loaded === 'number') onDownload?.(Math.round(e.loaded * 100));
      });
    },
  };
  const L = lang === 'en' ? 'en' : 'de';
  try {
    return await lm.create({ ...base, expectedOutputs: [{ type: 'text', languages: [L] }] });
  } catch {
    return await lm.create(base);
  }
}

/** Einmaliger Prompt an das lokale Modell (für kleine Aufgaben, z.B. Datierungs-Verfeinerung). */
export async function promptText(text, lang, onDownload) {
  const lm = getLM();
  if (!lm || typeof lm.create !== 'function') throw new Error('AI unsupported');
  const session = await createSession(lm, lang, onDownload);
  try {
    return (await session.prompt(text)).trim();
  } finally {
    session.destroy?.();
  }
}

// dataURL → Blob (für die multimodale Prompt-API).
async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

/**
 * Schlägt aus einem Fund-Foto on-device Fundtyp/Material/Epoche vor
 * (Chrome Built-in AI, multimodal, nur Desktop). Bewusst nur ein VORSCHLAG –
 * Fachleute bestätigen oder verwerfen. Liefert {findType, material, epoch} oder
 * null, wenn die multimodale KI nicht verfügbar ist. Es verlässt nichts das Gerät.
 *
 * @param {string} dataUrl – base64-Foto des Fundes
 * @param {string} lang    – 'de' | 'en'
 */
export async function suggestFromPhoto(dataUrl, lang = 'de') {
  const lm = getLM();
  if (!lm || typeof lm.create !== 'function' || !dataUrl) return null;
  let session;
  try {
    // Sitzung mit Bild-Eingabe; fällt sonst auf Standard zurück.
    session = await lm.create({ expectedInputs: [{ type: 'image' }] }).catch(() => lm.create({}));
  } catch {
    return null;
  }
  try {
    const blob = await dataUrlToBlob(dataUrl);
    const instr = lang === 'en'
      ? 'You see a photo of an archaeological find. Suggest the most likely find type, material and epoch. Answer ONLY as compact JSON: {"findType":"","material":"","epoch":""}. Use empty strings if unsure.'
      : 'Du siehst das Foto eines archäologischen Fundes. Schlage den wahrscheinlichsten Fundtyp, das Material und die Epoche vor. Antworte NUR als kompaktes JSON: {"findType":"","material":"","epoch":""}. Leere Strings, wenn unsicher.';
    // Multimodale Prompt-API: Inhalt als Array aus Text + Bild.
    const out = await session.prompt([
      { role: 'user', content: [
        { type: 'text', value: instr },
        { type: 'image', value: blob },
      ] },
    ]);
    const m = String(out || '').match(/\{[\s\S]*\}/);
    if (!m) return null;
    const obj = JSON.parse(m[0]);
    return {
      findType: (obj.findType || '').toString().slice(0, 80),
      material: (obj.material || '').toString().slice(0, 80),
      epoch: (obj.epoch || '').toString().slice(0, 80),
    };
  } catch {
    return null;
  } finally {
    session?.destroy?.();
  }
}

function top(map, n) {
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, n);
}

/** Verdichtet die Funde zu einem kompakten Datenblock für das Modell. (exportiert für Tests) */
export function aggregate(finds) {
  const list = finds || [];
  const byType = {}, byEpoch = {}, byMaterial = {}, bySite = {};
  let withGps = 0, samples = 0;
  const dates = [];
  for (const f of list) {
    if (f.findType) byType[f.findType] = (byType[f.findType] || 0) + 1;
    if (f.epoch) byEpoch[f.epoch] = (byEpoch[f.epoch] || 0) + 1;
    if (f.material) byMaterial[f.material] = (byMaterial[f.material] || 0) + 1;
    if (f.siteName) bySite[f.siteName] = (bySite[f.siteName] || 0) + 1;
    if (f.latitude != null && f.longitude != null) withGps++;
    if (f.isSample) samples++;
    if (f.findDate) dates.push(f.findDate);
  }
  dates.sort();
  const fmt = (entries) => entries.map(([k, v]) => `${k} (${v})`).join(', ') || '–';
  return [
    `Funde gesamt: ${list.length}`,
    `Grabung(en): ${fmt(top(bySite, 3))}`,
    `Fundtypen: ${fmt(top(byType, 6))}`,
    `Epochen: ${fmt(top(byEpoch, 6))}`,
    `Materialien: ${fmt(top(byMaterial, 6))}`,
    `Mit GPS verortet: ${withGps}`,
    `Proben: ${samples}`,
    dates.length ? `Zeitraum der Funddaten: ${dates[0]} bis ${dates[dates.length - 1]}` : null,
  ].filter(Boolean).join('\n');
}

function buildPrompt(finds, lang) {
  const data = aggregate(finds);
  if (lang === 'en') {
    return `You are assisting an archaeologist. Based ONLY on the following aggregated excavation data, write a factual draft report of 3–4 short paragraphs in English. Do not invent finds, dates or interpretations that are not supported by the data. Mention totals, dominant find types, materials and epochs, and spatial coverage. End with one sentence on suggested next documentation steps.\n\nDATA:\n${data}`;
  }
  return `Du unterstützt eine Archäologin/einen Archäologen. Schreibe AUSSCHLIESSLICH auf Basis der folgenden aggregierten Grabungsdaten einen sachlichen Berichtsentwurf von 3–4 kurzen Absätzen auf Deutsch. Erfinde keine Funde, Datierungen oder Interpretationen, die nicht durch die Daten gedeckt sind. Nenne Gesamtzahlen, dominierende Fundtypen, Materialien und Epochen sowie die räumliche Abdeckung. Schließe mit einem Satz zu sinnvollen nächsten Dokumentationsschritten.\n\nDATEN:\n${data}`;
}

/**
 * Erzeugt einen Berichtsentwurf on-device.
 * @param {Array} finds
 * @param {string} lang 'de' | 'en'
 * @param {(pct:number)=>void} onDownload – Fortschritt beim einmaligen Modell-Download
 */
export async function generateReportDraft(finds, lang, onDownload) {
  const lm = getLM();
  if (!lm || typeof lm.create !== 'function') throw new Error('AI unsupported');
  const session = await createSession(lm, lang, onDownload);
  try {
    return (await session.prompt(buildPrompt(finds, lang))).trim();
  } finally {
    session.destroy?.();
  }
}
