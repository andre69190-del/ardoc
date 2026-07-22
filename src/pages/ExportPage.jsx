import { useCallback, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import {
  FileDown, FileSpreadsheet, FileText, Tag, Package, Filter, ClipboardList,
} from 'lucide-react';
import db from '../db';
import { exportFindsAsCsv } from '../utils/export';
import { downloadRegisters } from '../lib/registersExport';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/i18n';
import PdfReport from '../components/export/PdfReport';
import FundLabel from '../components/export/FundLabel';
import AiReportAssistant from '../components/export/AiReportAssistant';

export default function ExportPage() {
  const finds = useLiveQuery(() =>
    db.finds.orderBy('createdAt').reverse().toArray()
  );
  const { success } = useToast();
  const { t } = useI18n();

  // Auswahl-Filter: Grabung / Befund / nur heute. So lässt sich gezielt drucken/
  // exportieren (z.B. pro Befund), nicht nur „alles".
  const [fSite, setFSite] = useState('');
  const [fContext, setFContext] = useState('');
  const [onlyToday, setOnlyToday] = useState(false);

  const sites = useMemo(
    () => [...new Set((finds || []).map((f) => f.siteName).filter(Boolean))].sort(),
    [finds]
  );
  const contexts = useMemo(
    () => [...new Set((finds || []).map((f) => f.context).filter(Boolean))].sort(),
    [finds]
  );

  const today = new Date().toISOString().slice(0, 10);
  const selected = useMemo(() => (finds || []).filter((f) => {
    if (fSite && f.siteName !== fSite) return false;
    if (fContext && f.context !== fContext) return false;
    if (onlyToday && (f.findDate || f.createdAt || '').slice(0, 10) !== today) return false;
    return true;
  }), [finds, fSite, fContext, onlyToday, today]);

  const handleCsvExport = useCallback(() => {
    if (!selected.length) return;
    const dateStr = new Date().toISOString().split('T')[0];
    exportFindsAsCsv(selected, `ardoc-export-${dateStr}.csv`);
    success(`${selected.length} ${t('exp.findsWord')} ${t('exp.csvExportedSuffix')}`);
  }, [selected, success, t]);

  const total = finds?.length || 0;
  const selCount = selected.length;
  const filtered = fSite || fContext || onlyToday;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center">
          <FileDown size={20} className="text-bernstein" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.export.t')}</h1>
          <p className="text-sm text-stein">{t('page.export.s')}</p>
        </div>
      </div>

      {/* Zusammenfassung + Auswahl-Filter */}
      {total > 0 && (
        <div className="card p-4 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <Package size={18} className="text-stein/40" />
            <p className="text-sm text-stein">
              <span className="font-semibold text-waldboden">{selCount}</span>
              {filtered ? <span className="text-stein/50"> / {total}</span> : null} {t('exp.findsWord')} {filtered ? t('exp.selected') : t('exp.available')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs text-stein/50"><Filter size={13} /> {t('exp.filter')}:</span>
            <select value={fSite} onChange={(e) => setFSite(e.target.value)} className="input text-sm py-1.5">
              <option value="">{t('exp.allSites')}</option>
              {sites.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={fContext} onChange={(e) => setFContext(e.target.value)} className="input text-sm py-1.5">
              <option value="">{t('exp.allContexts')}</option>
              {contexts.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button
              type="button"
              onClick={() => setOnlyToday((v) => !v)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${onlyToday ? 'bg-terracotta text-white' : 'bg-sand-100 text-stein/70'}`}
            >
              {t('exp.today')}
            </button>
            {filtered && (
              <button type="button" onClick={() => { setFSite(''); setFContext(''); setOnlyToday(false); }}
                className="text-xs font-medium text-terracotta hover:text-terracotta-700">
                {t('exp.reset')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {total === 0 && finds !== undefined && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-10 text-center mb-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-bernstein/10 flex items-center justify-center mx-auto mb-4">
            <FileDown size={28} className="text-bernstein" strokeWidth={1.5} />
          </div>
          <h3 className="font-serif text-lg text-waldboden mb-1">{t('exp.noFinds')}</h3>
          <p className="text-sm text-stein/60">
            {t('exp.noFindsSub')}
          </p>
        </motion.div>
      )}

      {/* Export-Karten */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* CSV Export */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="card p-5 flex flex-col"
        >
          <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center mb-4">
            <FileSpreadsheet size={24} className="text-success" strokeWidth={1.5} />
          </div>
          <h3 className="font-serif text-lg text-waldboden mb-1">{t('exp.csv')}</h3>
          <p className="text-xs text-stein/60 mb-4 flex-1">
            {t('exp.csvDesc')}
          </p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleCsvExport}
            disabled={!selCount}
            className="btn-primary flex items-center gap-2 w-full justify-center disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            {t('exp.csvBtn')}
          </motion.button>
        </motion.div>

        {/* PDF-Bericht */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="card p-5 flex flex-col"
        >
          <div className="w-12 h-12 rounded-xl bg-terracotta/10 flex items-center justify-center mb-4">
            <FileText size={24} className="text-terracotta" strokeWidth={1.5} />
          </div>
          <h3 className="font-serif text-lg text-waldboden mb-1">{t('exp.pdf')}</h3>
          <p className="text-xs text-stein/60 mb-4 flex-1">
            {t('exp.pdfDesc')}
          </p>
          <PdfReport finds={selected} />
        </motion.div>

        {/* Fundzettel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-5 flex flex-col"
        >
          <div className="w-12 h-12 rounded-xl bg-bernstein/10 flex items-center justify-center mb-4">
            <Tag size={24} className="text-bernstein" strokeWidth={1.5} />
          </div>
          <h3 className="font-serif text-lg text-waldboden mb-1">{t('exp.label')}</h3>
          <p className="text-xs text-stein/60 mb-4 flex-1">
            {t('exp.labelDesc')}
          </p>
          <FundLabel finds={selected} />
        </motion.div>

        {/* Verzeichnisse (Pflichtlisten) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card p-5 flex flex-col"
        >
          <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center mb-4">
            <ClipboardList size={24} className="text-info" strokeWidth={1.5} />
          </div>
          <h3 className="font-serif text-lg text-waldboden mb-1">{t('exp.registers')}</h3>
          <p className="text-xs text-stein/60 mb-4 flex-1">{t('exp.registersDesc')}</p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => downloadRegisters()
              .then((c) => success(t('exp.registersDone')
                .replace('{f}', c.finds).replace('{b}', c.contexts).replace('{p}', c.photos).replace('{s}', c.samples).replace('{z}', c.drawings)))
              .catch(() => success(t('set.t.exportFail')))}
            disabled={!total}
            className="btn-primary flex items-center gap-2 w-full justify-center disabled:opacity-50"
          >
            <ClipboardList size={16} />
            {t('exp.registersBtn')}
          </motion.button>
        </motion.div>
      </div>

      {/* KI-Berichtsassistent (on-device, Chrome Built-in AI) */}
      <AiReportAssistant finds={finds} />
    </div>
  );
}
