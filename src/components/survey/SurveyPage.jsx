import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Footprints, Plus, Trash2, MapPin, Download, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useI18n } from '../../i18n/i18n';
import * as survey from '../../lib/surveyService';

const METHODS = ['transect', 'grid', 'walkover', 'spot'];

export default function SurveyPage() {
  const { isAuthenticated, isDemo } = useAuth();
  const { success, error: showError } = useToast();
  const { t } = useI18n();
  const isAuthed = isAuthenticated && !isDemo;

  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const [number, setNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [surveyor, setSurveyor] = useState('');
  const [method, setMethod] = useState('transect');
  const [visibility, setVisibility] = useState('');
  const [landuse, setLanduse] = useState('');
  const [areaHa, setAreaHa] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [findCount, setFindCount] = useState('');
  const [findCategories, setFindCategories] = useState('');
  const [notes, setNotes] = useState('');

  const reload = useCallback(async () => {
    try { setUnits(await survey.loadSurvey(isAuthed)); }
    catch (err) { console.error(err); showError(t('survey.loadErr')); }
    finally { setLoading(false); }
  }, [isAuthed, showError]);

  useEffect(() => { reload(); }, [reload]);

  const fetchGPS = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Math.round(pos.coords.latitude * 1000000) / 1000000);
        setLongitude(Math.round(pos.coords.longitude * 1000000) / 1000000);
        setGpsLoading(false);
      },
      () => { showError(t('survey.gpsErr')); setGpsLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!number.trim()) { showError(t('survey.numberReq')); return; }
    setBusy(true);
    try {
      await survey.addSurveyUnit(
        { number, date, surveyor, method, visibility, landuse, areaHa, latitude, longitude, findCount, findCategories, notes },
        isAuthed
      );
      setNumber(''); setVisibility(''); setAreaHa(''); setLatitude(''); setLongitude('');
      setFindCount(''); setFindCategories(''); setNotes('');
      success(t('survey.saved'));
      await reload();
    } catch (err) { showError(t('survey.saveFail')); }
    finally { setBusy(false); }
  };

  const remove = async (id) => {
    try { await survey.deleteSurveyUnit(id, isAuthed); await reload(); }
    catch (err) { showError(t('survey.delFail')); }
  };

  const exportCsv = () => {
    const csv = survey.exportSurveyCsv(units);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ARDOC_Begehung.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <Footprints size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('survey.title')}</h1>
          <p className="text-sm text-stein">{t('survey.subtitle')}</p>
        </div>
      </div>
      <p className="text-sm text-stein/60 mb-6 max-w-2xl leading-relaxed">{t('survey.intro')}</p>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Begehungseinheit anlegen */}
          <form onSubmit={handleAdd} className="card p-4 space-y-2">
            <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1">{t('survey.newUnit')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input className="input" placeholder={t('survey.numberPh')} value={number} onChange={(e) => setNumber(e.target.value)} />
              <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <input className="input" placeholder={t('survey.surveyor')} value={surveyor} onChange={(e) => setSurveyor(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                {METHODS.map((m) => <option key={m} value={m}>{t('survey.method.' + m)}</option>)}
              </select>
              <input className="input" type="number" placeholder={t('survey.visibility')} value={visibility} onChange={(e) => setVisibility(e.target.value)} />
              <input className="input" placeholder={t('survey.landuse')} value={landuse} onChange={(e) => setLanduse(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input className="input" type="number" placeholder={t('survey.areaHa')} value={areaHa} onChange={(e) => setAreaHa(e.target.value)} />
              <input className="input" type="number" placeholder={t('survey.findCount')} value={findCount} onChange={(e) => setFindCount(e.target.value)} />
              <div className="flex gap-2">
                <input className="input flex-1" placeholder={t('survey.coords')} value={latitude && longitude ? `${latitude}, ${longitude}` : ''} readOnly />
                <button type="button" onClick={fetchGPS} disabled={gpsLoading} className="btn-secondary px-3 shrink-0" title={t('survey.gps')}>
                  {gpsLoading ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
                </button>
              </div>
            </div>
            <input className="input" placeholder={t('survey.categories')} value={findCategories} onChange={(e) => setFindCategories(e.target.value)} />
            <input className="input" placeholder={t('survey.notes')} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <button type="submit" disabled={busy} className="btn-primary mt-1 flex items-center gap-1.5 disabled:opacity-50">
              <Plus size={15} /> {t('survey.add')}
            </button>
          </form>

          {/* Liste */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider">{t('survey.units')} ({units.length})</p>
              {units.length > 0 && (
                <button onClick={exportCsv} className="text-xs text-terracotta hover:text-terracotta-700 font-medium flex items-center gap-1">
                  <Download size={13} /> {t('survey.export')}
                </button>
              )}
            </div>
            {units.length === 0 ? (
              <p className="text-center text-sm text-stein/50 py-8">{t('survey.empty')}</p>
            ) : (
              <ul className="divide-y divide-sand/50">
                {units.map((u) => (
                  <li key={u.id} className="py-2.5 flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm text-waldboden">{u.number}</span>
                        <span className="text-[11px] text-stein/50">{t('survey.method.' + u.method) || u.method}</span>
                        <span className="text-[11px] text-stein/40">{u.date}</span>
                        {u.findCount != null && (
                          <span className="text-[10px] font-semibold text-terracotta bg-terracotta/10 px-1.5 py-0.5 rounded-full">{u.findCount} {t('survey.finds')}</span>
                        )}
                      </div>
                      <p className="text-[11px] text-stein/55 mt-0.5 truncate">
                        {[u.landuse, u.visibility != null ? `${t('survey.visibility')}: ${u.visibility}%` : '', u.findCategories]
                          .filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    {u.latitude != null && u.longitude != null && <MapPin size={12} className="text-stein/30 shrink-0 mt-1" />}
                    <button onClick={() => remove(u.id)} className="text-error/50 hover:text-error p-1 shrink-0"><Trash2 size={13} /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
