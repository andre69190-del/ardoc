import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, ExternalLink, Loader2, ChevronDown } from 'lucide-react';
import { searchPeriods } from '../../lib/lodService';
import { useI18n } from '../../i18n/i18n';

/**
 * LodLookup – schlägt einen Begriff (z.B. die Epoche) live in offenen
 * Forschungsdatenbanken nach (iDAI.chronontology) und zeigt normierte
 * Perioden mit Zeitspanne und stabilem Link. Rein lesend, optional einklappbar.
 *
 * @param {string} term – Suchbegriff (z.B. find.epoch)
 */
export default function LodLookup({ term }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState('idle'); // idle | loading | done | error | empty
  const [results, setResults] = useState([]);

  const run = useCallback(async () => {
    if (!term || !term.trim()) return;
    setState('loading');
    try {
      const r = await searchPeriods(term);
      setResults(r);
      setState(r.length ? 'done' : 'empty');
    } catch (err) {
      console.error('[ARDOC] LOD lookup:', err);
      setState('error');
    }
  }, [term]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && state === 'idle') run();
  };

  if (!term || !term.trim()) return null;

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={toggle}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stein/70 hover:text-terracotta transition-colors"
      >
        <Database size={14} strokeWidth={1.8} />
        {t('lod.lookup')}
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-xl border border-sand-100 bg-sand-50/50 p-3">
              {state === 'loading' && (
                <p className="text-xs text-stein/50 flex items-center gap-2"><Loader2 size={13} className="animate-spin" /> {t('lod.loading')}</p>
              )}
              {state === 'error' && (
                <p className="text-xs text-error/80">
                  {t('lod.error')}{' '}
                  <a
                    href={`https://chronontology.dainst.org/?q=${encodeURIComponent(term)}`}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-terracotta hover:text-terracotta-700 underline"
                  >
                    <ExternalLink size={11} /> {t('lod.openWeb')}
                  </a>
                </p>
              )}
              {state === 'empty' && (
                <p className="text-xs text-stein/50">{t('lod.empty')}</p>
              )}
              {state === 'done' && (
                <ul className="space-y-2">
                  {results.map((r) => (
                    <li key={r.id} className="text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-waldboden">{r.nameDe || r.nameEn}</span>
                        {r.nameEn && r.nameDe && r.nameEn !== r.nameDe && (
                          <span className="text-stein/45">· {r.nameEn}</span>
                        )}
                      </div>
                      <div className="text-stein/55">
                        {r.timespan && <span>{r.timespan}</span>}
                        {r.region && <span> · {r.region}</span>}
                        {r.url && (
                          <a href={r.url} target="_blank" rel="noreferrer"
                            className="ml-1.5 inline-flex items-center gap-0.5 text-terracotta hover:text-terracotta-700">
                            <ExternalLink size={11} /> iDAI
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                  <li className="text-[10px] text-stein/40 pt-1 border-t border-sand-100">{t('lod.source')}</li>
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
