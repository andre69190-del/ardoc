import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Send, CheckCircle2 } from 'lucide-react';
import { submitSuggestion } from '../../lib/suggestionsService';
import { useI18n } from '../../i18n/i18n';

/**
 * SuggestionForm – Citizen Science: ein:e Besucher:in schlägt zu einem
 * öffentlichen Fund eine Bestimmung vor. Einklappbar, am Ende jeder Fundkarte.
 */
export default function SuggestionForm({ findId }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('');
  const [material, setMaterial] = useState('');
  const [epoch, setEpoch] = useState('');
  const [note, setNote] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!type.trim() && !material.trim() && !epoch.trim() && !note.trim()) {
      setErr(t('sug.empty'));
      return;
    }
    setBusy(true); setErr('');
    try {
      await submitSuggestion(findId, {
        suggestedType: type, suggestedMaterial: material,
        suggestedEpoch: epoch, note, authorName: name,
      });
      setDone(true);
    } catch {
      setErr(t('sug.failed'));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="mt-3 pt-3 border-t border-sand-100 flex items-center gap-2 text-xs text-success-700">
        <CheckCircle2 size={14} /> {t('sug.thanks')}
      </div>
    );
  }

  return (
    <div className="mt-3 pt-3 border-t border-sand-100">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700"
      >
        <Lightbulb size={13} /> {t('sug.propose')}
      </button>

      <AnimatePresence>
        {open && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={submit}
            className="overflow-hidden mt-2 space-y-2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input className="input text-sm" placeholder={t('sug.type')} value={type} onChange={(e) => setType(e.target.value)} />
              <input className="input text-sm" placeholder={t('sug.material')} value={material} onChange={(e) => setMaterial(e.target.value)} />
              <input className="input text-sm" placeholder={t('sug.epoch')} value={epoch} onChange={(e) => setEpoch(e.target.value)} />
            </div>
            <textarea className="input text-sm resize-none w-full" rows={2} placeholder={t('sug.note')} value={note} onChange={(e) => setNote(e.target.value)} />
            <input className="input text-sm w-full" placeholder={t('sug.name')} value={name} onChange={(e) => setName(e.target.value)} />
            {err && <p className="text-xs text-error/80">{err}</p>}
            <p className="text-[11px] text-stein/45">{t('sug.hint')}</p>
            <button type="submit" disabled={busy}
              className="btn-primary text-sm inline-flex items-center gap-1.5 disabled:opacity-50">
              <Send size={13} /> {busy ? t('sug.sending') : t('sug.send')}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
