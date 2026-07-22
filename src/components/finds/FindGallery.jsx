import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, SlidersHorizontal, LayoutGrid, List, Map,
  PlusCircle, PackageOpen, ArrowUpDown, X,
} from 'lucide-react';
import db from '../../db';
import { updateFind } from '../../lib/syncService';
import { useMode } from '../../context/ModeContext';
import { FIND_TYPES, STATUSES } from '../../utils/constants';
import { useI18n } from '../../i18n/i18n';
import FindCard from './FindCard';
import FindMap from './FindMap';
import CustomSelect from '../shared/CustomSelect';

const SORT_OPTIONS = [
  { value: 'date-desc',  labelKey: 'gal.sortNewest' },
  { value: 'date-asc',   labelKey: 'gal.sortOldest' },
  { value: 'type',        labelKey: 'gal.sortType' },
  { value: 'status',      labelKey: 'gal.sortStatus' },
  { value: 'inv',         labelKey: 'gal.sortInv' },
];

/**
 * FindGallery – Fund-Übersicht mit Such-, Filter- und Sortierfunktionen.
 * Passt sich automatisch an Feld-/Labor-Modus an.
 */
export default function FindGallery() {
  const { isField, isLab } = useMode();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, tv } = useI18n();
  const sortOpts = SORT_OPTIONS.map((o) => ({ value: o.value, label: t(o.labelKey) }));
  const tvOpts = (arr) => arr.map((v) => ({ value: v, label: tv(v) }));

  // ── State ────────────────────────────────────
  const [query, setQuery] = useState('');
  // Fundtyp-Filter ggf. aus dem URL-Parameter ?type=… vorbelegen
  // (z.B. Klick auf eine Fundtyp-Kachel im Dashboard).
  const initialType = searchParams.get('type') || '';
  const [typeFilter, setTypeFilter] = useState(
    FIND_TYPES.includes(initialType) ? initialType : ''
  );
  const [statusFilter, setStatusFilter] = useState('');
  const [siteFilter, setSiteFilter] = useState('');
  const [contextFilter, setContextFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulking, setBulking] = useState(false);
  const [sortBy, setSortBy] = useState('date-desc');
  const [viewMode, setViewMode] = useState(isField ? 'list' : 'grid'); // grid | list | map
  const [showFilters, setShowFilters] = useState(false);

  // Wenn Modus wechselt und viewMode nicht passt, anpassen
  useEffect(() => {
    if (isField && viewMode === 'grid') setViewMode('list');
  }, [isField, viewMode]);

  // Fundtyp-Filter übernehmen, wenn ?type=… in der URL steht/wechselt
  // (z.B. erneuter Klick auf eine Dashboard-Kachel).
  useEffect(() => {
    const p = searchParams.get('type') || '';
    if (FIND_TYPES.includes(p)) setTypeFilter(p);
  }, [searchParams]);

  // ── Live Data ────────────────────────────────
  const allFinds = useLiveQuery(() => db.finds.toArray(), []);
  const isLoading = allFinds === undefined;

  // Unique site names for filter dropdown
  const siteNames = useMemo(() => {
    if (!allFinds) return [];
    return [...new Set(allFinds.map((f) => f.siteName).filter(Boolean))].sort();
  }, [allFinds]);

  // Unique Befund/Schicht values (find.context) for filter dropdown
  const contextNames = useMemo(() => {
    if (!allFinds) return [];
    return [...new Set(allFinds.map((f) => f.context).filter(Boolean))].sort();
  }, [allFinds]);

  // ── Filter + Search + Sort ───────────────────
  const filteredFinds = useMemo(() => {
    if (!allFinds) return [];
    let results = [...allFinds];

    // Type filter
    if (typeFilter) {
      results = results.filter((f) => f.findType === typeFilter);
    }
    // Status filter
    if (statusFilter) {
      results = results.filter((f) => f.status === statusFilter);
    }
    // Site filter
    if (siteFilter) {
      results = results.filter((f) => f.siteName === siteFilter);
    }
    // Befund/Schicht filter
    if (contextFilter) {
      results = results.filter((f) => f.context === contextFilter);
    }
    // Zeitraum (Funddatum)
    if (dateFrom) {
      results = results.filter((f) => (f.findDate || '') >= dateFrom);
    }
    if (dateTo) {
      results = results.filter((f) => (f.findDate || '') <= dateTo);
    }
    // Text search
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      results = results.filter((f) =>
        [f.findType, f.material, f.siteName, f.notes, f.inventoryNumber, f.context, f.interpretation, f.finder]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }
    // Sort
    results.sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':  return (a.findDate || '').localeCompare(b.findDate || '');
        case 'date-desc': return (b.findDate || '').localeCompare(a.findDate || '');
        case 'type':      return (a.findType || '').localeCompare(b.findType || '');
        case 'status': {
          const order = STATUSES;
          return order.indexOf(a.status) - order.indexOf(b.status);
        }
        case 'inv':       return (a.inventoryNumber || '').localeCompare(b.inventoryNumber || '');
        default:          return 0;
      }
    });

    return results;
  }, [allFinds, typeFilter, statusFilter, siteFilter, contextFilter, dateFrom, dateTo, query, sortBy]);

  // ── Stats (Lab mode) ─────────────────────────
  const stats = useMemo(() => {
    if (!allFinds) return null;
    const byType = {};
    FIND_TYPES.forEach((t) => { byType[t] = 0; });
    allFinds.forEach((f) => { byType[f.findType] = (byType[f.findType] || 0) + 1; });
    return { total: allFinds.length, byType };
  }, [allFinds]);

  const activeFilterCount = [typeFilter, statusFilter, siteFilter, contextFilter, dateFrom, dateTo].filter(Boolean).length;

  // Massenbearbeitung: setzt den Status für ALLE aktuell gefilterten Funde.
  const applyBulkStatus = async () => {
    if (!bulkStatus || !filteredFinds.length || bulking) return;
    const msg = t('gal.bulkConfirm').replace('%n', String(filteredFinds.length));
    if (typeof window !== 'undefined' && !window.confirm(msg)) return;
    setBulking(true);
    try {
      const now = new Date().toISOString();
      for (const f of filteredFinds) {
        if (f.status === bulkStatus) continue;
        const updated = { ...f, status: bulkStatus, updatedAt: now };
        await db.finds.put(updated);
        try { await updateFind(updated); } catch { /* offline → wird gepuffert */ }
      }
      setBulkStatus('');
    } finally { setBulking(false); }
  };

  // ── Empty State ──────────────────────────────
  if (!isLoading && allFinds?.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-20 h-20 rounded-2xl bg-sand-light flex items-center justify-center mb-5 mx-auto">
            <PackageOpen size={36} className="text-stein/40" strokeWidth={1.2} />
          </div>
          <h2 className="font-serif text-xl text-waldboden mb-2">{t('gal.empty')}</h2>
          <p className="text-stein text-sm mb-6 max-w-xs">
            {t('gal.emptySub')}
          </p>
          <button onClick={() => navigate('/erfassen')} className="btn-primary">
            <PlusCircle size={18} />
            {t('gal.firstFind')}
          </button>
        </motion.div>
      </div>
    );
  }

  // ── No results for filter ────────────────────
  const noResults = !isLoading && filteredFinds.length === 0 && (allFinds?.length || 0) > 0;

  return (
    <div className={isField ? 'px-4 py-3' : 'p-6'}>
      {/* ══════ LAB: Stats Bar ══════ */}
      {isLab && stats && (
        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="font-semibold text-waldboden">{stats.total} {t('exp.findsWord')}</span>
          <span className="text-stein/30">|</span>
          {Object.entries(stats.byType)
            .filter(([, count]) => count > 0)
            .map(([type, count]) => (
              <span key={type} className="text-stein/60">
                {count} {tv(type)}
              </span>
            ))}
        </div>
      )}

      {/* ══════ SEARCH BAR ══════ */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stein/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('gal.search')}
            className="input pl-10 pr-8"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-stein/40 hover:text-stein"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* View toggle: list/grid/map */}
        <div className="flex border border-sand rounded-xl overflow-hidden">
          {isLab && (
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-waldboden text-white' : 'bg-white text-stein hover:bg-sand-light'}`}
              title={t('gal.gridView')}
            >
              <LayoutGrid size={18} />
            </button>
          )}
          <button
            onClick={() => setViewMode(isField ? 'list' : 'list')}
            className={`p-2 transition-colors ${(viewMode === 'list' || (isField && viewMode !== 'map')) ? 'bg-waldboden text-white' : 'bg-white text-stein hover:bg-sand-light'}`}
            title={t('gal.listView')}
          >
            <List size={18} />
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`p-2 transition-colors ${viewMode === 'map' ? 'bg-waldboden text-white' : 'bg-white text-stein hover:bg-sand-light'}`}
            title={t('dash.mapView')}
          >
            <Map size={18} />
          </button>
        </div>

        {/* Lab: filter toggle */}
        {isLab && (
          <button
            onClick={() => setShowFilters((p) => !p)}
            className={`btn-secondary px-3 py-2 relative ${showFilters ? 'bg-sand' : ''}`}
          >
            <SlidersHorizontal size={18} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-terracotta text-white text-[10px] flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* ══════ FIELD: Type Filter Chips ══════ */}
      {isField && (
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hidden pb-3 -mx-4 px-4">
          <button
            onClick={() => setTypeFilter('')}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              !typeFilter ? 'bg-waldboden text-white' : 'bg-sand-light text-stein hover:bg-sand'
            }`}
          >
            {t('gal.all')}
          </button>
          {FIND_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                typeFilter === type ? 'bg-waldboden text-white' : 'bg-sand-light text-stein hover:bg-sand'
              }`}
            >
              {tv(type)}
            </button>
          ))}
        </div>
      )}

      {/* ══════ LAB: Extended Filters ══════ */}
      <AnimatePresence>
        {isLab && showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="card p-4 mb-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('form.findType')}</label>
                <CustomSelect value={typeFilter} onChange={setTypeFilter} options={tvOpts(FIND_TYPES)} placeholder={t('gal.all')} />
              </div>
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('form.status')}</label>
                <CustomSelect value={statusFilter} onChange={setStatusFilter} options={tvOpts(STATUSES)} placeholder={t('gal.all')} />
              </div>
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('gal.site')}</label>
                <CustomSelect value={siteFilter} onChange={setSiteFilter} options={siteNames} placeholder={t('gal.all')} />
              </div>
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('gal.sort')}</label>
                <CustomSelect value={sortBy} onChange={setSortBy} options={sortOpts} />
              </div>
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('gal.context')}</label>
                <CustomSelect value={contextFilter} onChange={setContextFilter} options={contextNames} placeholder={t('gal.all')} />
              </div>
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('gal.dateFrom')}</label>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input w-full" />
              </div>
              <div>
                <label className="text-xs font-medium text-stein mb-1 block">{t('gal.dateTo')}</label>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input w-full" />
              </div>

              {activeFilterCount > 0 && (
                <div className="col-span-full">
                  <button
                    onClick={() => { setTypeFilter(''); setStatusFilter(''); setSiteFilter(''); setContextFilter(''); setDateFrom(''); setDateTo(''); }}
                    className="text-xs text-terracotta hover:text-terracotta-700 font-medium"
                  >
                    {t('gal.resetFilter')}
                  </button>
                </div>
              )}

              {filteredFinds.length > 0 && (
                <div className="col-span-full border-t border-sand/40 pt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-stein">{t('gal.bulk')}</span>
                  <div className="min-w-[170px]">
                    <CustomSelect value={bulkStatus} onChange={setBulkStatus} options={tvOpts(STATUSES)} placeholder={t('gal.bulkStatus')} />
                  </div>
                  <button
                    type="button"
                    onClick={applyBulkStatus}
                    disabled={!bulkStatus || bulking}
                    className="btn-secondary text-xs disabled:opacity-50"
                  >
                    {bulking ? '…' : `${t('gal.bulkApply')} (${filteredFinds.length})`}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════ FIELD: Sort pill ══════ */}
      {isField && (
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-stein/50">{filteredFinds.length} {t('exp.findsWord')}</span>
          <CustomSelect value={sortBy} onChange={setSortBy} options={sortOpts} />
        </div>
      )}

      {/* ══════ NO RESULTS ══════ */}
      {noResults && (
        <div className="text-center py-12">
          <Search size={32} className="text-stein/20 mx-auto mb-3" />
          <p className="text-stein/50 text-sm">{t('gal.noResults')}</p>
          <button
            onClick={() => { setQuery(''); setTypeFilter(''); setStatusFilter(''); setSiteFilter(''); }}
            className="text-terracotta text-sm font-medium mt-2 hover:text-terracotta-700"
          >
            {t('gal.resetFilter')}
          </button>
        </div>
      )}

      {/* ══════ RESULTS ══════ */}
      {!noResults && (
        <>
          {/* MAP VIEW */}
          {viewMode === 'map' && (
            <>
              {/* Field: full-screen map */}
              {isField && (
                <FindMap
                  finds={filteredFinds}
                  className="h-[calc(100vh-220px)] -mx-4"
                />
              )}
              {/* Lab: split view – map + list */}
              {isLab && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                  <FindMap
                    finds={filteredFinds}
                    className="lg:col-span-3 h-[500px]"
                  />
                  <div className="lg:col-span-2 space-y-2 max-h-[500px] overflow-y-auto scrollbar-hidden">
                    {filteredFinds.map((find, i) => (
                      <FindCard key={find.id} find={find} index={i} variant="row" />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* LIST VIEW */}
          {viewMode === 'list' && (
            <div className="space-y-2">
              {filteredFinds.map((find, i) => (
                <FindCard key={find.id} find={find} index={i} variant="row" />
              ))}
            </div>
          )}

          {/* GRID VIEW (lab only) */}
          {viewMode === 'grid' && isLab && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredFinds.map((find, i) => (
                <FindCard key={find.id} find={find} index={i} variant="card" />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
