import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Globe, Search, Download, ArrowRight, MapPin, Ruler, Layers } from 'lucide-react';
import { fetchPublicFinds, downloadCatalogJson } from '../../lib/catalogService';
import { useI18n } from '../../i18n/i18n';
import SuggestionForm from './SuggestionForm';

function num(v) { return v == null ? null : Number(v); }

function FindCard({ f }) {
  const { t, tv } = useI18n();
  const dims = [num(f.length_mm), num(f.width_mm), num(f.height_mm)].filter((x) => x != null);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-waldboden truncate">{tv(f.find_type) || t('word.find')}</p>
          <p className="text-xs text-stein/55 font-mono">{f.inventory_number}</p>
        </div>
        {f.epoch && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-bernstein/10 text-bernstein shrink-0">
            {tv(f.epoch)}
          </span>
        )}
      </div>

      <dl className="text-xs text-stein/70 space-y-1">
        {f.material && <div className="flex gap-1.5"><Layers size={13} className="text-stein/40 mt-0.5 shrink-0" /><span>{tv(f.material)}</span></div>}
        {f.site_name && <div className="flex gap-1.5"><MapPin size={13} className="text-stein/40 mt-0.5 shrink-0" /><span>{f.site_name}</span></div>}
        {dims.length > 0 && <div className="flex gap-1.5"><Ruler size={13} className="text-stein/40 mt-0.5 shrink-0" /><span>{dims.join(' × ')} mm</span></div>}
      </dl>

      {f.interpretation && (
        <p className="text-xs text-stein/60 leading-relaxed mt-2 line-clamp-3">{f.interpretation}</p>
      )}

      <SuggestionForm findId={f.id} />
    </motion.div>
  );
}

export default function PublicCatalog() {
  const { t } = useI18n();
  const [finds, setFinds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errDetail, setErrDetail] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    fetchPublicFinds()
      .then(setFinds)
      .catch((err) => {
        console.error('[ARDOC] Katalog:', err);
        setError(true);
        // Genaue Ursache sichtbar machen (Diagnose): Code + Meldung.
        const code = err?.code ? `${err.code}: ` : '';
        const msg = err?.message || err?.error_description || String(err);
        let hint = '';
        if (/column .* does not exist|relation .* does not exist|42P01|42703/i.test(`${code}${msg}`)) {
          hint = ' → Datenbank-Migration fehlt (supabase-public-catalog-migration.sql ausführen).';
        } else if (/jwt|api key|401|invalid|anon/i.test(`${code}${msg}`)) {
          hint = ' → Supabase-Schlüssel/Umgebungsvariablen prüfen.';
        } else if (/failed to fetch|networkerror|load failed/i.test(msg)) {
          hint = ' → Netzwerk/CORS oder Supabase-URL prüfen.';
        }
        setErrDetail(`${code}${msg}${hint}`);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return finds;
    return finds.filter((f) =>
      [f.find_type, f.material, f.site_name, f.epoch, f.interpretation, f.inventory_number]
        .filter(Boolean).join(' ').toLowerCase().includes(s)
    );
  }, [finds, q]);

  return (
    <div className="min-h-screen bg-kalkstein">
      {/* Header */}
      <header className="bg-waldboden text-kalkstein">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Globe size={20} className="text-terracotta-300" />
            </div>
            <div>
              <h1 className="font-serif text-2xl">{t('page.catalog.t')}</h1>
              <p className="text-sm text-kalkstein/60">{t('page.catalog.s')}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-6">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stein/40" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('cat.search')}
              className="input w-full pl-9"
            />
          </div>
          <button
            onClick={() => downloadCatalogJson(filtered)}
            disabled={filtered.length === 0}
            className="btn-secondary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download size={15} /> {t('cat.json')}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-7 h-7 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-sm text-error/80">{t('cat.loadErr')}</p>
            {errDetail && (
              <p className="mt-2 text-xs text-stein/50 font-mono max-w-xl mx-auto break-words">{errDetail}</p>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-sm text-stein/50 py-16">
            {finds.length === 0 ? t('cat.empty') : t('cat.noHits')}
          </p>
        ) : (
          <>
            <p className="text-xs text-stein/50 mb-3">{filtered.length} {t('cat.of')} {finds.length} {t('cat.finds')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((f) => <FindCard key={f.id} f={f} />)}
            </div>
          </>
        )}

        {/* Footer-Link in die App */}
        <div className="mt-10 pt-6 border-t border-sand-200 text-center">
          <a href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:text-terracotta-700">
            {t('cat.open')} <ArrowRight size={15} />
          </a>
          <p className="text-[11px] text-stein/40 mt-2">{t('cat.builtby')}</p>
        </div>
      </main>
    </div>
  );
}
