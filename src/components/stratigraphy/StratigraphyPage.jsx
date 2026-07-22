import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { Layers, Plus, Trash2, ArrowDown, Network, ChevronRight, Package, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/i18n';
import db from '../../db';
import * as strat from '../../lib/stratigraphyService';
import { mergedList, isCustomValue } from '../../utils/customLists';
import HarrisMatrix from './HarrisMatrix';
import ContextDatingSuggestion from './ContextDatingSuggestion';

const CONTEXT_TYPES = ['Schicht', 'Grube', 'Mauer', 'Graben', 'Verfüllung', 'Planum', 'Pfostenloch', 'Sonstiges'];

// Single-Context: ordnet jeden Befundtyp einer Aufnahme-Kategorie zu (deposit/
// cut/structure/burial/default) für die passende Aufnahme-Checkliste.
function recCategory(type) {
  const t = (type || '').toLowerCase();
  if (/(schicht|verfüllung|planum|brand)/.test(t)) return 'deposit';
  if (/(grube|graben|pfosten|brunnen)/.test(t)) return 'cut';
  if (/(mauer|fußboden|estrich|ofen|herd)/.test(t)) return 'structure';
  if (/grab/.test(t)) return 'burial';
  return 'default';
}

export default function StratigraphyPage() {
  const { isAuthenticated, isDemo } = useAuth();
  const { success, error: showError } = useToast();
  const { t, tv } = useI18n();
  const navigate = useNavigate();
  const isAuthed = isAuthenticated && !isDemo;

  const [contexts, setContexts] = useState([]);
  const [relations, setRelations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCtx, setExpandedCtx] = useState(null);

  // Funde (lokal) – um sie je Befund anzuzeigen (Befund = "Behälter", Funde liegen darin)
  const allFinds = useLiveQuery(() => db.finds.toArray(), [], []);
  const findsOf = (ctxId) => (allFinds || []).filter((f) => f.contextId === ctxId);

  const [number, setNumber] = useState('');
  const [type, setType] = useState(CONTEXT_TYPES[0]);
  const [description, setDescription] = useState('');
  const [phase, setPhase] = useState('');
  const [period, setPeriod] = useState('');
  const [tpq, setTpq] = useState('');
  const [taq, setTaq] = useState('');
  const [upperId, setUpperId] = useState('');
  const [lowerId, setLowerId] = useState('');
  const [relKind, setRelKind] = useState('super'); // 'super' | 'same'
  const [relUncertain, setRelUncertain] = useState(false);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    try {
      const { contexts: c, relations: r } = await strat.loadStratigraphy(isAuthed);
      setContexts(c); setRelations(r);
    } catch (err) { console.error(err); showError(t('strat.t.loadErr')); }
    finally { setLoading(false); }
  }, [isAuthed, showError]);

  useEffect(() => { reload(); }, [reload]);

  const nameOf = (id) => { const c = contexts.find((x) => x.id === id); return c ? (c.number || c.type) : '—'; };

  const handleAddContext = async (e) => {
    e.preventDefault();
    if (!number.trim()) { showError(t('strat.t.numberReq')); return; }
    setBusy(true);
    try {
      await strat.addContext({ number, type, description, phase, period, tpq, taq }, isAuthed);
      setNumber(''); setDescription(''); setTpq(''); setTaq('');
      success(t('strat.t.created'));
      await reload();
    } catch (err) { showError(t('strat.t.createFail')); }
    finally { setBusy(false); }
  };

  const handleAddRelation = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await strat.addRelation(upperId, lowerId, { kind: relKind, uncertain: relUncertain }, isAuthed);
      setUpperId(''); setLowerId(''); setRelUncertain(false);
      success(t('strat.t.relSaved'));
      await reload();
    } catch (err) { showError(err.message || t('strat.t.relFail')); }
    finally { setBusy(false); }
  };

  const removeContext = async (id) => {
    try { await strat.deleteContext(id, isAuthed); await reload(); success(t('strat.t.ctxDeleted')); }
    catch (err) { showError(t('strat.t.delFail')); }
  };
  const removeRelation = async (id) => {
    try { await strat.deleteRelation(id, isAuthed); await reload(); }
    catch (err) { showError(t('strat.t.delFail')); }
  };

  const exportData = async () => {
    try {
      const blob = await strat.exportStratigraphyZip(contexts, relations);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ARDOC_Stratigraphie.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (err) { showError(t('strat.t.delFail')); }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <Layers size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.strat.t')}</h1>
          <p className="text-sm text-stein">{t('page.strat.s')}</p>
        </div>
      </div>
      <p className="text-sm text-stein/60 mb-6 max-w-2xl leading-relaxed">
        {t('strat.intro')}
      </p>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Befund anlegen */}
          <form onSubmit={handleAddContext} className="card p-4">
            <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('strat.newContext')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input className="input" placeholder={t('strat.numberPh')} value={number} onChange={(e) => setNumber(e.target.value)} />
              <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
                {mergedList('contextType', CONTEXT_TYPES).map((ct) => (
                  <option key={ct} value={ct}>{tv(ct)}{isCustomValue('contextType', ct) ? ` (${t('cl.mark')})` : ''}</option>
                ))}
              </select>
              <input className="input" placeholder={t('strat.descPh')} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              <input className="input" placeholder={t('strat.phasePh')} value={phase} onChange={(e) => setPhase(e.target.value)} title={t('strat.phaseHint')} />
              <input className="input" placeholder={t('strat.periodPh')} value={period} onChange={(e) => setPeriod(e.target.value)} title={t('strat.periodHint')} />
              <input className="input" type="number" placeholder={t('strat.tpqPh')} value={tpq} onChange={(e) => setTpq(e.target.value)} title={t('strat.tpqHint')} />
              <input className="input" type="number" placeholder={t('strat.taqPh')} value={taq} onChange={(e) => setTaq(e.target.value)} title={t('strat.taqHint')} />
            </div>
            {/* Single-Context: typ-spezifische Aufnahme-Checkliste */}
            <div className="mt-2 rounded-lg bg-sand-50/60 border border-sand-100 px-3 py-2">
              <p className="text-[11px] text-stein/70 leading-relaxed">
                <span className="font-semibold text-waldboden">{t('strat.rec.title')}: </span>
                {t('strat.rec.' + recCategory(type))}
              </p>
            </div>
            <button type="submit" disabled={busy} className="btn-primary mt-3 flex items-center gap-1.5 disabled:opacity-50">
              <Plus size={15} /> {t('strat.addContext')}
            </button>
          </form>

          {/* Beziehung anlegen */}
          {contexts.length >= 2 && (
            <form onSubmit={handleAddRelation} className="card p-4">
              <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('strat.relation')}</p>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <select className="input w-auto" value={relKind} onChange={(e) => setRelKind(e.target.value)}>
                  <option value="super">{t('strat.kind.super')}</option>
                  <option value="same">{t('strat.kind.same')}</option>
                </select>
                <label className="flex items-center gap-1.5 text-xs text-stein/70 select-none">
                  <input type="checkbox" checked={relUncertain} onChange={(e) => setRelUncertain(e.target.checked)} />
                  {t('strat.uncertain')}
                </label>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <select className="input flex-1" value={upperId} onChange={(e) => setUpperId(e.target.value)}>
                  <option value="">{relKind === 'same' ? t('strat.ctxA') : t('strat.upper')}</option>
                  {contexts.map((c) => <option key={c.id} value={c.id}>{c.number || tv(c.type)}</option>)}
                </select>
                <div className="flex items-center justify-center gap-1 text-stein/50 text-xs whitespace-nowrap">
                  {relKind === 'same' ? <span className="font-bold">=</span> : <ArrowDown size={14} />}
                  {relKind === 'same' ? t('strat.sameAs') : t('strat.liesOver')}
                </div>
                <select className="input flex-1" value={lowerId} onChange={(e) => setLowerId(e.target.value)}>
                  <option value="">{relKind === 'same' ? t('strat.ctxB') : t('strat.lower')}</option>
                  {contexts.map((c) => <option key={c.id} value={c.id}>{c.number || tv(c.type)}</option>)}
                </select>
                <button type="submit" disabled={busy} className="btn-secondary disabled:opacity-50">{t('strat.connect')}</button>
              </div>
            </form>
          )}

          {/* Harris-Matrix */}
          <div className="card p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <Network size={16} className="text-terracotta" />
              <h3 className="font-serif text-base text-waldboden">{t('strat.matrix')}</h3>
            </div>
            {contexts.length === 0 ? (
              <p className="text-center text-sm text-stein/50 py-8">{t('strat.noContexts')}</p>
            ) : (
              <>
                <HarrisMatrix contexts={contexts} relations={relations} onSelect={(c) => setExpandedCtx(c.id)} />
                <p className="text-[11px] text-stein/40 mt-3 text-center">
                  {t('strat.matrixHint')}
                </p>
                <button onClick={exportData} className="mt-2 mx-auto flex items-center gap-1.5 text-xs text-terracotta hover:text-terracotta-700 font-medium">
                  <Download size={13} /> {t('strat.exportData')}
                </button>
              </>
            )}
          </div>

          {/* Listen */}
          {contexts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="card p-4">
                <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('strat.contexts')} ({contexts.length})</p>
                <ul className="space-y-1.5">
                  {contexts.map((c) => {
                    const ctxFinds = findsOf(c.id);
                    const open = expandedCtx === c.id;
                    return (
                      <li key={c.id}>
                        <div className="flex items-center gap-2 text-sm">
                          <button
                            onClick={() => ctxFinds.length && setExpandedCtx(open ? null : c.id)}
                            className="flex items-center gap-2 flex-1 text-left hover:text-terracotta transition-colors"
                          >
                            <ChevronRight size={13} className={`text-stein/30 transition-transform ${open ? 'rotate-90' : ''} ${ctxFinds.length ? '' : 'opacity-0'}`} />
                            <span className="font-mono text-waldboden">{c.number || '—'}</span>
                            <span className="text-xs text-stein/50">{tv(c.type)}</span>
                            {ctxFinds.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-terracotta bg-terracotta/10 px-1.5 py-0.5 rounded-full">
                                <Package size={10} /> {ctxFinds.length}
                              </span>
                            )}
                          </button>
                          <button onClick={() => removeContext(c.id)} className="text-error/50 hover:text-error p-1"><Trash2 size={13} /></button>
                        </div>
                        {open && ctxFinds.length > 0 && (
                          <>
                            <ul className="mt-1 ml-5 space-y-1 border-l border-sand-200 pl-2">
                              {ctxFinds.map((f) => (
                                <li key={f.id}>
                                  <button
                                    onClick={() => navigate(`/funde/${f.id}`)}
                                    className="flex items-center gap-1.5 text-xs text-stein/70 hover:text-terracotta transition-colors w-full text-left"
                                  >
                                    <span className="font-mono text-stein/50">{f.inventoryNumber}</span>
                                    <span className="truncate">{[f.findType, f.material].filter(Boolean).map(tv).join(' – ')}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                            <ContextDatingSuggestion contextId={c.id} finds={ctxFinds} />
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="card p-4">
                <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('strat.relations')} ({relations.length})</p>
                {relations.length === 0 ? (
                  <p className="text-xs text-stein/40">{t('strat.noRelations')}</p>
                ) : (
                  <ul className="space-y-1.5">
                    {relations.map((r) => (
                      <li key={r.id} className="flex items-center gap-2 text-sm">
                        <span className="font-mono text-waldboden">{nameOf(r.upperId)}</span>
                        {r.kind === 'same'
                          ? <span className="text-stein/50 font-bold">=</span>
                          : <ArrowDown size={12} className="text-stein/40" />}
                        <span className="font-mono text-waldboden">{nameOf(r.lowerId)}</span>
                        {r.uncertain && <span className="text-[10px] text-bernstein bg-bernstein/10 px-1.5 py-0.5 rounded-full">{t('strat.uncertainShort')}</span>}
                        <button onClick={() => removeRelation(r.id)} className="ml-auto text-error/50 hover:text-error p-1"><Trash2 size={13} /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
