import { useEffect, useState, useCallback } from 'react';
import { Lightbulb, Check, X } from 'lucide-react';
import { listSuggestionsForFind, setSuggestionStatus } from '../../lib/suggestionsService';
import { useI18n } from '../../i18n/i18n';

/**
 * SuggestionsReview – zeigt dem Fund-Eigentümer die Citizen-Science-Vorschläge
 * zu einem (öffentlichen) Fund und erlaubt Bestätigen/Ablehnen.
 * Wird nur angezeigt, wenn der Fund in der Cloud liegt (supabaseId vorhanden).
 */
export default function SuggestionsReview({ supabaseId }) {
  const { t } = useI18n();
  const [items, setItems] = useState(null);

  const load = useCallback(async () => {
    if (!supabaseId) return;
    try {
      setItems(await listSuggestionsForFind(supabaseId));
    } catch {
      setItems([]);
    }
  }, [supabaseId]);

  useEffect(() => { load(); }, [load]);

  const review = async (id, status) => {
    try {
      await setSuggestionStatus(id, status);
      setItems((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    } catch { /* ignore */ }
  };

  if (!supabaseId || !items || items.length === 0) return null;

  const badge = (status) => {
    const map = {
      bestaetigt: 'bg-success/15 text-success-700',
      abgelehnt: 'bg-error/15 text-error-700',
      offen: 'bg-bernstein/15 text-bernstein',
    };
    return map[status] || map.offen;
  };

  return (
    <div className="card p-5 mt-4">
      <div className="flex items-center gap-2.5 mb-3">
        <Lightbulb size={16} className="text-terracotta" />
        <h3 className="font-serif text-base text-waldboden">{t('sugrev.title')}</h3>
      </div>
      <ul className="space-y-3">
        {items.map((s) => (
          <li key={s.id} className="border border-sand-100 rounded-xl p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm text-waldboden">
                {[s.suggested_type, s.suggested_material, s.suggested_epoch].filter(Boolean).join(' · ') || '—'}
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${badge(s.status)}`}>
                {t('sugrev.' + s.status)}
              </span>
            </div>
            {s.note && <p className="text-xs text-stein/65 mt-1">{s.note}</p>}
            <p className="text-[11px] text-stein/45 mt-1">
              {s.author_name ? s.author_name : t('sugrev.anon')} · {(s.created_at || '').slice(0, 10)}
            </p>
            {s.status === 'offen' && (
              <div className="flex gap-2 mt-2">
                <button onClick={() => review(s.id, 'bestaetigt')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-success-700 bg-success/10 hover:bg-success/20 px-2.5 py-1 rounded-full">
                  <Check size={12} /> {t('sugrev.confirm')}
                </button>
                <button onClick={() => review(s.id, 'abgelehnt')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-error-700 bg-error/10 hover:bg-error/20 px-2.5 py-1 rounded-full">
                  <X size={12} /> {t('sugrev.reject')}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
