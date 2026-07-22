import { useState, useEffect } from 'react';
import { History } from 'lucide-react';
import { getFindHistory } from '../../lib/auditService';
import { useI18n } from '../../i18n/i18n';

/**
 * Zeigt die Änderungs-Historie eines Fundes (aus dem Audit-Log).
 * Erscheint nur, wenn Einträge vorhanden sind (Konto + Migration nötig).
 */
export default function FindHistory({ supabaseId }) {
  const { t, lang } = useI18n();
  const ACTION_LABEL = { INSERT: t('hist.created'), UPDATE: t('hist.changed'), DELETE: t('hist.deleted') };
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;
    getFindHistory(supabaseId).then((d) => { if (active) setItems(d); });
    return () => { active = false; };
  }, [supabaseId]);

  if (!items.length) return null;

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2.5 mb-3">
        <History size={16} className="text-terracotta" />
        <h3 className="font-serif text-base text-waldboden">{t('hist.title')}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.id} className="flex gap-3 text-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-terracotta/50 mt-2 shrink-0" />
            <div>
              <p className="text-waldboden">{it.summary || `${t('word.find')} ${ACTION_LABEL[it.action] || it.action}`}</p>
              <p className="text-[11px] text-stein/45">
                {it.changed_at ? new Date(it.changed_at).toLocaleString(lang === 'en' ? 'en-GB' : 'de-DE') : ''}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
