import { supabase } from './supabase';
import { isAiAvailable, promptText } from './aiAssistant';

/**
 * ARDOC – Cloud-KI (Google Gemini über die Edge Function `ai-proxy`).
 *
 * Optional und opt-in: standardmäßig AUS. Wenn eingeschaltet, läuft die KI
 * geräteunabhängig (auch am Handy) und leistungsfähiger als die On-Device-KI –
 * dafür werden die gesendeten Daten an den KI-Dienst übertragen. Der Key liegt
 * sicher serverseitig in der Edge Function, nie im Browser.
 */

const LS = 'ardoc-cloud-ai';

export function isCloudAiEnabled() {
  try { return localStorage.getItem(LS) === 'true'; } catch { return false; }
}

export function setCloudAiEnabled(on) {
  try { localStorage.setItem(LS, on ? 'true' : 'false'); } catch { /* ignore */ }
}

async function invoke(payload) {
  const { data, error } = await supabase.functions.invoke('ai-proxy', { body: payload });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return (data?.text || '').trim();
}

/** Einfacher Textprompt an die Cloud-KI. */
export async function cloudPromptText(prompt) {
  return invoke({ task: 'text', prompt });
}

/** Ist überhaupt eine KI nutzbar (Cloud eingeschaltet ODER On-Device verfügbar)? */
export function isAnyAiAvailable() {
  return isCloudAiEnabled() || isAiAvailable();
}

/**
 * Textgenerierung über die jeweils verfügbare KI: Cloud (wenn eingeschaltet),
 * sonst On-Device. Wirft, wenn keine KI verfügbar ist.
 */
export async function generateText(prompt, lang = 'de') {
  if (isCloudAiEnabled()) return cloudPromptText(prompt);
  if (isAiAvailable()) return promptText(prompt, lang);
  throw new Error('no-ai');
}

/**
 * Vertiefte KI-Klassifikation eines Fundes aus dem Foto (Schwerpunkt Keramik):
 * Warenart, Form/Randtyp, Verzierung, Datierung – plus bis zu drei alternative
 * Ansprachen. Nutzt die Cloud-KI-Vision (ai-proxy); nur verfügbar, wenn Cloud-KI
 * eingeschaltet ist. Hinweis: Dies ist eine Vision-LLM-Einschätzung (kein
 * trainiertes Fachmodell wie ArchAIDE) – immer fachlich prüfen.
 */
export async function cloudClassifyFind(dataUrl, lang = 'de') {
  if (!dataUrl) return null;
  if (!isCloudAiEnabled()) throw new Error('cloud-off');
  const instr = lang === 'en'
    ? 'You are an archaeology specialist. Classify the find in the photo (focus on pottery if applicable). Answer ONLY as compact JSON: {"ware":"","form":"","decoration":"","dating":"","confidence":"high|medium|low","alternatives":["",""]} . Use empty strings/arrays if unsure.'
    : 'Du bist Archäologie-Fachperson. Klassifiziere den Fund auf dem Foto (Schwerpunkt Keramik, falls zutreffend). Antworte NUR als kompaktes JSON: {"ware":"","form":"","decoration":"","dating":"","confidence":"high|medium|low","alternatives":["",""]} . Leere Strings/Arrays, wenn unsicher.';
  const out = await invoke({ task: 'vision', prompt: instr, image: dataUrl });
  const m = String(out || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const o = JSON.parse(m[0]);
    const s = (v) => (v == null ? '' : String(v).slice(0, 120));
    return {
      ware: s(o.ware),
      form: s(o.form),
      decoration: s(o.decoration),
      dating: s(o.dating),
      confidence: s(o.confidence),
      alternatives: Array.isArray(o.alternatives) ? o.alternatives.map(s).filter(Boolean).slice(0, 3) : [],
    };
  } catch {
    return null;
  }
}

/** Fundvorschlag (Fundtyp/Material/Epoche) aus einem Foto – geräteunabhängig. */
export async function cloudSuggestFromPhoto(dataUrl, lang = 'de') {
  if (!dataUrl) return null;
  const instr = lang === 'en'
    ? 'You see a photo of an archaeological find. Suggest the most likely find type, material and epoch. Answer ONLY as compact JSON: {"findType":"","material":"","epoch":""}. Use empty strings if unsure.'
    : 'Du siehst das Foto eines archäologischen Fundes. Schlage den wahrscheinlichsten Fundtyp, das Material und die Epoche vor. Antworte NUR als kompaktes JSON: {"findType":"","material":"","epoch":""}. Leere Strings, wenn unsicher.';
  const out = await invoke({ task: 'vision', prompt: instr, image: dataUrl });
  const m = String(out || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const o = JSON.parse(m[0]);
    return {
      findType: (o.findType || '').toString().slice(0, 80),
      material: (o.material || '').toString().slice(0, 80),
      epoch: (o.epoch || '').toString().slice(0, 80),
    };
  } catch {
    return null;
  }
}
