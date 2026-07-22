import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Globe, CheckCircle2, AlertTriangle, Info, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { useToast } from '../../context/ToastContext';
import { checkFind } from '../../lib/plausibility';
import { buildComparandaLinks, suggestComparandaTerms } from '../../lib/comparandaService';
import { updateFind } from '../../lib/syncService';

const LEVEL_ICON = { error: AlertTriangle, warn: AlertTriangle, info: Info };
const LEVEL_CLS = {
  error: 'text-error', warn: 'text-bernstein', info: 'text-info',
};

/**
 * Gebündelte KI-Vorschläge zu einem Fund. Alle Ergebnisse sind reine Vorschläge,
 * die geprüft und manuell übernommen werden – nichts wird automatisch geändert.
 */
export default function FindAiSuggestions({ find }) {
  const { t, lang } = useI18n();
  const { success, error: showError } = useToast();
  const [plaus, setPlaus] = useState(null);
  const [links, setLinks] = useState(null);
  const [terms, setTerms] = useState('');
  const [busy, setBusy] = useState(false);
  const [refUrl, setRefUrl] = useState('');
  const [refNote, setRefNote] = useState('');

  const parallels = find.parallels || [];

  const runPlaus = () => setPlaus(checkFind(find, lang));

  const runComparanda = async () => {
    setLinks(buildComparandaLinks(find));
    setBusy(true);
    try {
      const tt = await suggestComparandaTerms(find, lang);
      if (tt) setTerms(tt);
    } catch { /* optional */ }
    setBusy(false);
  };

  const saveParallel = async () => {
    const url = refUrl.trim();
    if (!url) return;
    try {
      const next = [...parallels, { url, note: refNote.trim(), addedAt: new Date().toISOString() }];
      await updateFind({ ...find, parallels: next });
      setRefUrl(''); setRefNote('');
      success(t('ai.comp.saved'));
    } catch (e) { console.error(e); showError(t('ai.saveFail')); }
  };

  const removeParallel = async (i) => {
    try {
      const next = parallels.filter((_, idx) => idx !== i);
      await updateFind({ ...find, parallels: next });
    } catch (e) { console.error(e); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={18} className="text-terracotta" strokeWidth={1.5} />
        <h3 className="font-serif text-base text-waldboden">{t('aisug.title')}</h3>
      </div>
      <p className="text-xs text-stein/60 mb-4">{t('ai.subtitle')}</p>

      {/* Plausibilitäts-Check */}
      <div className="mb-4">
        <button onClick={runPlaus} className="btn-secondary text-sm flex items-center gap-1.5">
          <CheckCircle2 size={15} /> {t('ai.plaus.btn')}
        </button>
        {plaus && (
          <ul className="mt-2 space-y-1.5">
            {plaus.map((h, i) => {
              const Icon = LEVEL_ICON[h.level] || Info;
              return (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Icon size={14} className={`mt-0.5 shrink-0 ${LEVEL_CLS[h.level] || 'text-info'}`} />
                  <span className="text-stein/80">{h.text}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Online-Parallelen */}
      <div className="border-t border-sand-dark/40 pt-4">
        <button onClick={runComparanda} disabled={busy} className="btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-50">
          <Globe size={15} /> {t('ai.comp.btn')}
        </button>
        <p className="text-[11px] text-stein/50 mt-1.5">{t('ai.comp.hint')}</p>

        {terms && (
          <p className="mt-2 text-xs text-stein/70"><span className="font-semibold">{t('ai.comp.terms')}:</span> {terms}</p>
        )}

        {links && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {links.map((l) => (
              <a key={l.key} href={l.url} target="_blank" rel="noopener noreferrer"
                 className="text-xs px-2.5 py-1 rounded-full bg-info/10 text-info hover:bg-info/20 flex items-center gap-1">
                {l.label} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        )}

        {/* gespeicherte, geprüfte Parallelen */}
        {parallels.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {parallels.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-terracotta hover:underline break-all flex items-center gap-1">
                  {p.note || p.url} <ExternalLink size={11} className="shrink-0" />
                </a>
                <button onClick={() => removeParallel(i)} className="ml-auto text-error/50 hover:text-error p-0.5"><Trash2 size={13} /></button>
              </li>
            ))}
          </ul>
        )}

        {/* geprüfte Parallele eintragen */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-end">
          <input value={refUrl} onChange={(e) => setRefUrl(e.target.value)} className="input text-sm" placeholder={t('ai.comp.refPh')} />
          <input value={refNote} onChange={(e) => setRefNote(e.target.value)} className="input text-sm" placeholder={t('ai.comp.notePh')} />
          <button onClick={saveParallel} disabled={!refUrl.trim()} className="btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-50">
            <Plus size={15} /> {t('ai.comp.save')}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
