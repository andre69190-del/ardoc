import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, Check, X, ArrowRight } from 'lucide-react';
import { listSuggestionsForMyFinds, setSuggestionStatus } from '../../lib/suggestionsService';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18n';

/**
 * SuggestionsInbox – zentrale Übersicht über alle Citizen-Science-Vorschläge
 * zu den EIGENEN Funden. Fachleute können hier gebündelt bestätigen/ablehnen.
 * Nur mit Konto (die Vorschläge liegen in der Cloud).
 */
export default function SuggestionsInbox() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState('offen'); // offen | alle

  const load = useCallback(async () => {
    if (!user?.id) { setItems([]); return; }
    try {
      setItems(await listSuggestionsForMyFinds(user.id));
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const review = async (id, status) => {
    try {
      await setSuggestionStatus(id, status);
      setItems((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    } catch { /* ignore */ }
  };

  const header = (
    <div className="flex items-center gap-3 mb-1">
      <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
        <Lightbulb size={20} className="text-terracotta" strokeWidth={1.5} />
      </div>
      <div>
        <h1 className="font-serif text-2xl text-waldboden">{t('inbox.title')}</h1>
        <p className="text-sm text-stein">{t('inbox.sub')}</p>
      </div>
    </div>
  );

  if (!user?.id) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        {header}
        <p className="text-sm text-stein/60 mt-6">{t('inbox.needLogin')}</p>
      </div>
    );
  }

  const shown = (items || []).filter((s) => (filter === 'offen' ? s.status === 'offen' : true));
  const openCount = (items || []).filter((s) => s.status === 'offen').length;

  const badge = (status) => ({
    bestaetigt: 'bg-success/15 text-success-700',
    abgelehnt: 'bg-error/15 text-error-700',
    offen: 'bg-bernstein/15 text-bernstein',
  }[status] || 'bg-bernstein/15 text-bernstein');

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {header}

      <div className="flex items-center gap-2 mt-5 mb-3">
        <button onClick={() => setFilter('offen')}
          className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${filter === 'offen' ? 'bg-terracotta text-white' : 'bg-sand-100 text-stein/70'}`}>
          {t('inbox.open')} ({openCount})
        </button>
        <button onClick={() => setFilter('alle')}
          className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${filter === 'alle' ? 'bg-terracotta text-white' : 'bg-sand-100 text-stein/70'}`}>
          {t('inbox.all')}
        </button>
      </div>

      {items === null ? (
        <div className="flex justify-center p-10"><div className="w-6 h-6 border-2 border-terracotta/30 border-t-terracotta rounded-full animate-spin" /></div>
      ) : shown.length === 0 ? (
        <p className="text-sm text-stein/55 py-8 text-center">{t('inbox.empty')}</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((s) => {
            const inv = s.finds?.inventory_number;
            const site = s.finds?.site_name;
            return (
              <li key={s.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-waldboden">
                      {[s.suggested_type, s.suggested_material, s.suggested_epoch].filter(Boolean).join(' · ') || '—'}
                    </p>
                    <p className="text-xs text-stein/50 mt-0.5">
                      {t('inbox.forFind')}: <span className="font-mono">{inv || '—'}</span>{site ? ` · ${site}` : ''}
                    </p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${badge(s.status)}`}>
                    {t('sugrev.' + s.status)}
                  </span>
                </div>
                {s.note && <p className="text-xs text-stein/65 mt-2">{s.note}</p>}
                <p className="text-[11px] text-stein/45 mt-1">
                  {s.author_name ? s.author_name : t('sugrev.anon')} · {(s.created_at || '').slice(0, 10)}
                </p>
                <div className="flex items-center gap-2 mt-2.5">
                  {s.status === 'offen' && (
                    <>
                      <button onClick={() => review(s.id, 'bestaetigt')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-success-700 bg-success/10 hover:bg-success/20 px-2.5 py-1 rounded-full">
                        <Check size={12} /> {t('sugrev.confirm')}
                      </button>
                      <button onClick={() => review(s.id, 'abgelehnt')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-error-700 bg-error/10 hover:bg-error/20 px-2.5 py-1 rounded-full">
                        <X size={12} /> {t('sugrev.reject')}
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link to="/katalog" className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:text-terracotta-700 mt-6">
        {t('inbox.toCatalog')} <ArrowRight size={15} />
      </Link>
    </div>
  );
}
