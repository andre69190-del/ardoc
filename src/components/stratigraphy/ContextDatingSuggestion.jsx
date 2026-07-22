import { useState } from 'react';
import { CalendarClock, Check } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';
import { useToast } from '../../context/ToastContext';
import { suggestContextDating } from '../../lib/contextDating';
import db from '../../db';

/**
 * Vorschlag einer Befund-Datierung aus dem Fundspektrum. Nur Vorschlag:
 * der/die Bearbeiter:in bestätigt mit „Übernehmen" → schreibt TPQ/TAQ in den Befund.
 */
export default function ContextDatingSuggestion({ contextId, finds }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [res, setRes] = useState(undefined); // undefined=nicht geprüft, null=nichts datierbar

  const run = () => setRes(suggestContextDating(finds, lang));

  const apply = async () => {
    if (!res) return;
    try {
      await db.contexts.update(contextId, { tpq: res.tpq, taq: res.taq });
      toast.success(`${t('ai.ctxdate.tpq')}: ${res.tpqText}`);
    } catch (e) { console.error(e); toast.error(t('ai.saveFail')); }
  };

  return (
    <div className="mt-2 ml-5 pl-2">
      <button onClick={run} className="text-xs text-terracotta hover:underline flex items-center gap-1">
        <CalendarClock size={12} /> {t('ai.ctxdate.btn')}
      </button>
      {res === null && <p className="text-[11px] text-stein/50 mt-1">{t('ai.ctxdate.none')}</p>}
      {res && (
        <div className="mt-1.5 text-xs text-stein/80 bg-sand-light/60 rounded-lg p-2 space-y-0.5">
          <p><span className="font-semibold">{t('ai.ctxdate.span')}:</span> {res.spanText}</p>
          <p><span className="font-semibold">{t('ai.ctxdate.tpq')}:</span> {res.tpqText}</p>
          <p className="text-[11px] text-stein/50">{t('ai.ctxdate.basis')}: {res.basis.map((b) => b.inv).join(', ')}</p>
          <button onClick={apply} className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-success hover:underline">
            <Check size={12} /> {t('ai.ctxdate.apply')}
          </button>
        </div>
      )}
    </div>
  );
}
