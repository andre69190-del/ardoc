import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings as SettingsIcon, Monitor, Smartphone,
  RotateCcw, Trash2, Database, Heart, AlertTriangle,
  LogOut, User, Shield, GraduationCap, Users, Download, FileText, Upload, Cloud,
} from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import FeedbackForm from '../future/FeedbackForm';
import AuxRegistersEditor from './AuxRegistersEditor';
import InstallSection from './InstallSection';
import DocumentationSection from './DocumentationSection';
import ThemeSection from './ThemeSection';
import CustomListsSection from './CustomListsSection';
import { getInventoryCode, setInventoryCode } from '../../utils/inventory';
import { exportMyData, deleteMyAccount, importData } from '../../lib/privacyService';
import { importFindsFromCsv, importSurveyPoints } from '../../lib/csvImport';
import { getCustomFieldDefs, setCustomFieldDefs, slugifyKey } from '../../utils/customFields';
import { PROJECT_TEMPLATES } from '../../utils/projectTemplates';
import { downloadCidocExport, downloadFairBundle } from '../../lib/exportStandards';
import { downloadAdex } from '../../lib/adexExport';
import { downloadShapefile } from '../../lib/shapefileExport';
import { downloadFindsGeoJson } from '../../lib/geoExport';
import { generateSiteReport } from '../../lib/siteReport';
import { useI18n } from '../../i18n/i18n';
import { seedDatabase } from '../../seedData';
import { isProfiMode, setProfiMode as saveProfiMode } from '../../utils/constants';
import { isCloudAiEnabled, setCloudAiEnabled } from '../../lib/cloudAi';
import db from '../../db';

const LS_SITE_KEY = 'ardoc-last-site';
const LS_FINDER_KEY = 'ardoc-last-finder';

function SectionTitle({ children }) {
  return (
    <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-3">
      {children}
    </h3>
  );
}

/* ─── Experten / Credits ─────────────────────────────── */
const SUPPORTERS = [
  'Deutsches Archäologisches Institut (DAI), Berlin',
  'Bundesdenkmalamt, Wien (Abt. Archäologie)',
  'ArchaeoBW GmbH, Gerlingen',
  'Ruhr-Universität Bochum, ArWiGeZi',
  'Archäologisches Museum Frankfurt',
  'Verein Erlebnis Archäologie, Eggenburg',
  'Kelten- und Römermuseum ARGENTUM, Mühldorf',
];

export default function Settings() {
  const { mode, setMode, isOverridden, screenMode } = useMode();
  const { success, error: showError } = useToast();
  const { user, isDemo, isAuthenticated, signOut } = useAuth();
  const { lang, setLang, t } = useI18n();

  const [profiMode, setProfiModeState] = useState(() => isProfiMode());
  const [cloudAi, setCloudAiState] = useState(() => isCloudAiEnabled());
  const [siteName, setSiteName] = useState('');
  const [finder, setFinder] = useState('');
  const [invCode, setInvCode] = useState('');
  const [coordMethod, setCoordMethod] = useState('');
  const [surveyCrs, setSurveyCrs] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showAccountDelete, setShowAccountDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try { await exportMyData(); success(t('set.t.exported')); }
    catch (err) { console.error(err); showError(t('set.t.exportFail')); }
    finally { setExporting(false); }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await importData(file);
      success(`${t('set.t.importedColon')} ${r.finds} ${t('set.t.finds')}, ${r.diary} ${t('set.t.diary')}`);
    } catch (err) { console.error(err); showError(t('set.t.importFail')); }
  };

  const handleCsvImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await importFindsFromCsv(file);
      success(`${r.count} ${t('set.t.importedCsv')}`);
    } catch (err) { console.error(err); showError(t('set.t.csvFail')); }
  };

  const handleSurveyImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await importSurveyPoints(file, surveyCrs);
      success(`${r.count} ${t('set.t.surveyPts')}`);
    } catch (err) { console.error(err); showError(t('set.t.exportFail')); }
  };

  // Benutzerdefinierte Felder
  const [fieldDefs, setFieldDefs] = useState(() => getCustomFieldDefs());
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const persistDefs = (defs) => { setFieldDefs(defs); setCustomFieldDefs(defs); };
  const addField = () => {
    const label = newFieldLabel.trim();
    if (label.length < 2) { showError(t('set.t.enterFieldName')); return; }
    const key = slugifyKey(label);
    if (fieldDefs.some((f) => f.key === key)) { showError(t('set.t.fieldExists')); return; }
    persistDefs([...fieldDefs, { key, label, type: newFieldType }]);
    setNewFieldLabel('');
    success(t('set.t.fieldAdded'));
  };
  const removeField = (key) => persistDefs(fieldDefs.filter((f) => f.key !== key));

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try { await deleteMyAccount(); window.location.reload(); }
    catch (err) { console.error(err); showError(t('set.t.accountDelFail')); setDeletingAccount(false); }
  };

  // Defaults aus localStorage laden
  useEffect(() => {
    try {
      setSiteName(localStorage.getItem(LS_SITE_KEY) || '');
      setFinder(localStorage.getItem(LS_FINDER_KEY) || '');
      setInvCode(getInventoryCode());
      setCoordMethod(localStorage.getItem('ardoc-default-coordmethod') || '');
    } catch {}
  }, []);

  const saveCoordMethod = (val) => {
    setCoordMethod(val);
    try { localStorage.setItem('ardoc-default-coordmethod', val); } catch {}
  };

  const saveSiteName = (val) => {
    setSiteName(val);
    try { localStorage.setItem(LS_SITE_KEY, val); } catch {}
  };

  const saveInvCode = (val) => {
    setInvCode(setInventoryCode(val)); // bereinigt (Großbuchstaben, A-Z0-9, max 6)
  };

  const saveFinder = (val) => {
    setFinder(val);
    try { localStorage.setItem(LS_FINDER_KEY, val); } catch {}
  };

  const handleLoadDemo = async () => {
    try {
      await db.transaction('rw', db.finds, db.diaryEntries, async () => {
        await db.finds.clear();
        await db.diaryEntries.clear();
      });
      const result = await seedDatabase();
      if (result) {
        success(t('set.t.demoLoaded'));
      } else {
        showError(t('set.t.demoFail'));
      }
    } catch (err) {
      console.error('Demo seed error:', err);
      showError(t('set.t.demoErr'));
    }
  };

  const handleDeleteAll = async () => {
    setDeleting(true);
    try {
      await db.transaction('rw', db.finds, db.diaryEntries, async () => {
        await db.finds.clear();
        await db.diaryEntries.clear();
      });
      success(t('set.t.allDeleted'));
      setShowDeleteConfirm(false);
    } catch (err) {
      console.error('Delete error:', err);
      showError(t('toast.deleteErr'));
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      // Reload to go back to landing page
      window.location.reload();
    } catch (err) {
      console.error('Logout error:', err);
      showError(t('set.t.logoutErr'));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── App installieren (nur wenn noch nicht installiert) ── */}
      <InstallSection />

      {/* ── Darstellung (Hell/Dunkel/System) ── */}
      <ThemeSection />

      {/* ── Eigene Listenwerte (projektbezogen, normkonform) ── */}
      <CustomListsSection />

      {/* ── Dokumentation als PDF herunterladen ── */}
      <DocumentationSection />

      {/* ── Account / Auth Status ────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.account')}</SectionTitle>

        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isDemo ? 'bg-bernstein/10' : 'bg-success/10'
          }`}>
            {isDemo ? (
              <Shield size={18} className="text-bernstein" />
            ) : (
              <User size={18} className="text-success" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            {isDemo ? (
              <>
                <p className="text-sm font-semibold text-waldboden">{t('set.demoMode')}</p>
                <p className="text-xs text-stein/50">{t('set.demoDesc')}</p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-waldboden">
                  {user?.user_metadata?.name || t('set.loggedIn')}
                </p>
                <p className="text-xs text-stein/50 truncate">{user?.email}</p>
              </>
            )}
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleLogout}
          disabled={loggingOut}
          className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl transition-colors disabled:opacity-50 ${
            isDemo
              ? 'bg-terracotta text-white hover:bg-terracotta-700 font-medium shadow-sm'
              : 'text-terracotta/80 hover:text-terracotta hover:bg-terracotta/5'
          }`}
        >
          <LogOut size={15} />
          {loggingOut ? t('set.loggingOut') : (isDemo ? t('set.endDemo') : t('set.logout'))}
        </motion.button>
      </motion.div>

      {/* ── Profi / Hobby Modus ────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.03 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.docMode')}</SectionTitle>
        <p className="text-sm text-stein/60 mb-4">
          {t('set.docModeDesc')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Hobby */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { setProfiModeState(false); saveProfiMode(false); }}
            className={`p-3 rounded-xl border-2 transition-all text-left ${
              !profiMode
                ? 'border-terracotta bg-terracotta/5'
                : 'border-sand-100 hover:border-sand-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Users size={16} className={!profiMode ? 'text-terracotta' : 'text-stein/40'} />
              <span className={`text-sm font-semibold ${!profiMode ? 'text-terracotta' : 'text-waldboden'}`}>
                {t('set.hobby')}
              </span>
            </div>
            <p className="text-xs text-stein/50">
              {t('set.hobbyDesc')}
            </p>
          </motion.button>

          {/* Profi */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { setProfiModeState(true); saveProfiMode(true); }}
            className={`p-3 rounded-xl border-2 transition-all text-left ${
              profiMode
                ? 'border-terracotta bg-terracotta/5'
                : 'border-sand-100 hover:border-sand-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <GraduationCap size={16} className={profiMode ? 'text-terracotta' : 'text-stein/40'} />
              <span className={`text-sm font-semibold ${profiMode ? 'text-terracotta' : 'text-waldboden'}`}>
                {t('set.pro')}
              </span>
            </div>
            <p className="text-xs text-stein/50">
              {t('set.proDesc')}
            </p>
          </motion.button>
        </div>
      </motion.div>

      {/* ── Cloud-KI (opt-in) ──────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.035 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.cloudAi')}</SectionTitle>
        <p className="text-sm text-stein/60 mb-4">{t('set.cloudAiDesc')}</p>
        <button
          type="button"
          onClick={() => { const n = !cloudAi; setCloudAiState(n); setCloudAiEnabled(n); }}
          className={`w-full p-3 rounded-xl border-2 transition-all text-left flex items-center gap-3 ${
            cloudAi ? 'border-terracotta bg-terracotta/5' : 'border-sand-100 hover:border-sand-200'
          }`}
        >
          <Cloud size={18} className={cloudAi ? 'text-terracotta' : 'text-stein/40'} />
          <div className="flex-1">
            <span className={`text-sm font-semibold ${cloudAi ? 'text-terracotta' : 'text-waldboden'}`}>
              {cloudAi ? t('set.cloudAiOn') : t('set.cloudAiOff')}
            </span>
            <p className="text-xs text-stein/50">{t('set.cloudAiHint')}</p>
          </div>
          <span className={`shrink-0 w-10 h-6 rounded-full transition-colors relative ${cloudAi ? 'bg-terracotta' : 'bg-sand-200'}`}>
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${cloudAi ? 'left-[18px]' : 'left-0.5'}`} />
          </span>
        </button>
      </motion.div>

      {/* ── Modus ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.displayMode')}</SectionTitle>
        <p className="text-sm text-stein/60 mb-4">
          {t('set.displayDesc')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Auto */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setMode(null)}
            className={`p-3 rounded-xl border-2 transition-all text-left ${
              !isOverridden
                ? 'border-terracotta bg-terracotta/5'
                : 'border-sand-100 hover:border-sand-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <RotateCcw size={16} className={!isOverridden ? 'text-terracotta' : 'text-stein/40'} />
              <span className={`text-sm font-semibold ${!isOverridden ? 'text-terracotta' : 'text-waldboden'}`}>
                {t('set.auto')}
              </span>
            </div>
            <p className="text-xs text-stein/50">
              {t('set.detects')} {screenMode === 'field' ? t('set.fieldMode') : t('set.labMode')}
            </p>
          </motion.button>

          {/* Feld */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setMode('field')}
            className={`p-3 rounded-xl border-2 transition-all text-left ${
              isOverridden && mode === 'field'
                ? 'border-terracotta bg-terracotta/5'
                : 'border-sand-100 hover:border-sand-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Smartphone size={16} className={isOverridden && mode === 'field' ? 'text-terracotta' : 'text-stein/40'} />
              <span className={`text-sm font-semibold ${isOverridden && mode === 'field' ? 'text-terracotta' : 'text-waldboden'}`}>
                {t('set.fieldMode')}
              </span>
            </div>
            <p className="text-xs text-stein/50">{t('set.forceMobile')}</p>
          </motion.button>

          {/* Labor */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setMode('lab')}
            className={`p-3 rounded-xl border-2 transition-all text-left ${
              isOverridden && mode === 'lab'
                ? 'border-terracotta bg-terracotta/5'
                : 'border-sand-100 hover:border-sand-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Monitor size={16} className={isOverridden && mode === 'lab' ? 'text-terracotta' : 'text-stein/40'} />
              <span className={`text-sm font-semibold ${isOverridden && mode === 'lab' ? 'text-terracotta' : 'text-waldboden'}`}>
                {t('set.labMode')}
              </span>
            </div>
            <p className="text-xs text-stein/50">{t('set.forceDesktop')}</p>
          </motion.button>
        </div>
      </motion.div>

      {/* ── Standard-Werte ────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.defaults')}</SectionTitle>
        <p className="text-sm text-stein/60 mb-4">
          {t('set.defaultsDesc')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
              {t('set.defaultSite')}
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => saveSiteName(e.target.value)}
              placeholder={t('form.siteName.ph')}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
              {t('set.defaultFinder')}
            </label>
            <input
              type="text"
              value={finder}
              onChange={(e) => saveFinder(e.target.value)}
              placeholder={t('set.finderPh')}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
              {t('set.invCode')}
            </label>
            <input
              type="text"
              value={invCode}
              onChange={(e) => saveInvCode(e.target.value)}
              placeholder={t('set.invCodePh')}
              maxLength={6}
              className="input w-full uppercase"
            />
            <p className="text-[11px] text-stein/50 mt-1">{t('set.invCodeDesc')}</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
              {t('set.defaultCoordMethod')}
            </label>
            <select
              value={coordMethod}
              onChange={(e) => saveCoordMethod(e.target.value)}
              className="input w-full"
            >
              <option value="">{t('set.noDefault')}</option>
              <option value="phone-gps">{t('coordm.phone')}</option>
              <option value="rtk-gnss">{t('coordm.rtk')}</option>
              <option value="total-station">{t('coordm.total')}</option>
              <option value="local-grid">{t('coordm.grid')}</option>
              <option value="manual">{t('coordm.manual')}</option>
            </select>
            <p className="text-[11px] text-stein/50 mt-1">{t('set.defaultCoordMethodDesc')}</p>
          </div>
        </div>
      </motion.div>

      {/* ── Datenbank ─────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.database')}</SectionTitle>

        <div className="flex flex-wrap gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleLoadDemo}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Database size={15} />
            {t('set.loadDemo')}
          </motion.button>

          <label className="btn-secondary flex items-center gap-2 text-sm cursor-pointer">
            <Upload size={15} />
            {t('set.importData')}
            <input type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />
          </label>

          <label className="btn-secondary flex items-center gap-2 text-sm cursor-pointer">
            <Upload size={15} />
            {t('set.importCsv')}
            <input type="file" accept=".csv,text/csv" onChange={handleCsvImport} className="hidden" />
          </label>

          <div className="flex flex-col gap-1.5">
            <select value={surveyCrs} onChange={(e) => setSurveyCrs(e.target.value)} className="input text-sm py-2" title={t('set.surveyCrs')}>
              <option value="">{t('set.surveyCrsLatLng')}</option>
              <option value="EPSG:25832">ETRS89 / UTM 32N (EPSG:25832)</option>
              <option value="EPSG:25833">ETRS89 / UTM 33N (EPSG:25833)</option>
              <option value="EPSG:31467">Gauß-Krüger 3 (EPSG:31467)</option>
              <option value="EPSG:31468">Gauß-Krüger 4 (EPSG:31468)</option>
            </select>
            <label className="btn-secondary flex items-center gap-2 text-sm cursor-pointer">
              <Upload size={15} />
              {t('set.importSurvey')}
              <input type="file" accept=".csv,text/csv" onChange={handleSurveyImport} className="hidden" />
            </label>
          </div>

          {!showDeleteConfirm ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl
                         text-error/70 hover:text-error hover:bg-error/5 transition-colors"
            >
              <Trash2 size={15} />
              {t('set.deleteAll')}
            </motion.button>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center gap-3 p-3 bg-error/5 border border-error/20 rounded-xl"
              >
                <AlertTriangle size={18} className="text-error shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-error">{t('set.deleteAllQ')}</p>
                  <p className="text-xs text-stein/50">{t('set.deleteAllDesc')}</p>
                </div>
                <div className="flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDeleteAll}
                    disabled={deleting}
                    className="px-3 py-1.5 bg-error text-white text-xs font-semibold rounded-lg hover:bg-error-700 transition-colors disabled:opacity-50"
                  >
                    {deleting ? t('set.deleting') : t('set.yesDelete')}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-stein/50 hover:text-waldboden rounded-lg transition-colors"
                  >
                    {t('btn.cancel')}
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </motion.div>

      {/* ── Zusätzliche Verzeichnisse ───────────── */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
        <AuxRegistersEditor />
      </motion.div>

      {/* ── Sprache / Language ───────────────── */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
        <SectionTitle>Sprache / Language</SectionTitle>
        <div className="flex gap-2">
          {[['de', 'Deutsch'], ['en', 'English']].map(([code, label]) => (
            <motion.button
              key={code}
              whileTap={{ scale: 0.97 }}
              onClick={() => setLang(code)}
              className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                lang === code ? 'border-terracotta bg-terracotta/5 text-terracotta' : 'border-sand-100 text-stein/60'
              }`}
            >
              {label}
            </motion.button>
          ))}
        </div>
        <p className="text-[11px] text-stein/40 mt-2">{t('set.langHint')}</p>
      </motion.div>

      {/* ── Benutzerdefinierte Felder ────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.customFields')}</SectionTitle>
        <p className="text-sm text-stein/60 mb-3">
          {t('set.customFieldsDesc')}
        </p>

        {/* Projekt-Vorlagen: Zusatzfelder mit einem Klick laden (statt bei Null zu starten) */}
        <div className="mb-4 rounded-xl border border-sand-100 bg-sand-50/40 p-3">
          <p className="text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">{t('set.templates')}</p>
          <div className="flex flex-wrap gap-2">
            {PROJECT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                title={tpl.desc}
                onClick={() => { persistDefs(tpl.fields); success(t('set.templateLoaded').replace('{name}', tpl.name)); }}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-sand-200 hover:border-terracotta/40 hover:text-terracotta text-stein/70 transition-colors"
              >
                + {tpl.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-stein/45">{t('set.templatesHint')}</p>
        </div>
        {fieldDefs.length > 0 && (
          <div className="space-y-1.5 mb-3">
            {fieldDefs.map((f) => (
              <div key={f.key} className="flex items-center gap-2 text-sm bg-sand-50/60 rounded-lg px-3 py-1.5">
                <span className="text-waldboden">{f.label}</span>
                <span className="text-xs text-stein/40">({f.type === 'number' ? t('set.number') : t('set.text')})</span>
                <button onClick={() => removeField(f.key)} className="ml-auto text-error/50 hover:text-error p-1"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <input className="input flex-1" placeholder={t('set.fieldName')} value={newFieldLabel} onChange={(e) => setNewFieldLabel(e.target.value)} />
          <select className="input sm:w-32" value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}>
            <option value="text">{t('set.text')}</option>
            <option value="number">{t('set.number')}</option>
          </select>
          <motion.button whileTap={{ scale: 0.97 }} onClick={addField} className="btn-secondary text-sm">{t('set.addField')}</motion.button>
        </div>
      </motion.div>

      {/* ── Datenschutz / DSGVO ──────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.17 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.privacy')}</SectionTitle>
        <p className="text-sm text-stein/60 mb-4">
          {t('set.privacyDesc')}
        </p>
        <div className="flex flex-wrap gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleExport}
            disabled={exporting}
            className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <Download size={15} />
            {exporting ? t('set.exporting') : t('set.exportMyData')}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => downloadCidocExport().then(() => success(t('set.t.cidoc'))).catch(() => showError(t('set.t.exportFail')))}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Download size={15} />
            CIDOC-CRM-Export
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => downloadFindsGeoJson().then(() => success(t('set.t.geojson'))).catch(() => showError(t('set.t.exportFail')))}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Download size={15} />
            GeoJSON (GIS)
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => downloadShapefile()
              .then(({ exported, skipped }) => success(t('set.t.shp').replace('{n}', exported).replace('{s}', skipped)))
              .catch(() => showError(t('set.t.exportFail')))}
            className="btn-secondary flex items-center gap-2 text-sm"
            title="Shapefile (.zip) für QGIS / QField / ArcGIS"
          >
            <Download size={15} />
            Shapefile (GIS)
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => downloadAdex()
              .then(({ exported, skipped }) => success(t('set.t.adex')
                .replace('{n}', exported).replace('{s}', skipped)))
              .catch(() => showError(t('set.t.exportFail')))}
            className="btn-secondary flex items-center gap-2 text-sm"
            title="Archäologischer DateneXport – Standard der Landesarchäologien"
          >
            <Download size={15} />
            ADeX (Landesarchäologien)
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => downloadFairBundle().then(() => success(t('set.t.fair'))).catch(() => showError(t('set.t.exportFail')))}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <Download size={15} />
            FAIR-Archivpaket (ZIP)
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => generateSiteReport().then(() => success(t('set.t.report'))).catch(() => showError(t('set.t.reportFail')))}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <FileText size={15} />
            {t('set.siteReport')} (PDF)
          </motion.button>

          <a
            href="/datenschutz"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl text-stein/70 hover:text-waldboden hover:bg-sand-50 transition-colors"
          >
            <FileText size={15} />
            {t('set.privacyPolicy')}
          </a>
        </div>

        {isAuthenticated && !isDemo && (
          <div className="mt-4 pt-4 border-t border-sand-100">
            {!showAccountDelete ? (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowAccountDelete(true)}
                className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl text-error/70 hover:text-error hover:bg-error/5 transition-colors"
              >
                <Trash2 size={15} />
                {t('set.deleteAccount')}
              </motion.button>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-error/5 border border-error/20 rounded-xl">
                <AlertTriangle size={18} className="text-error shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-error">{t('set.deleteAccountQ')}</p>
                  <p className="text-xs text-stein/50">{t('set.deleteAccountDesc')}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deletingAccount}
                    className="px-3 py-1.5 bg-error text-white text-xs font-semibold rounded-lg hover:bg-error-700 transition-colors disabled:opacity-50"
                  >
                    {deletingAccount ? t('set.deleting') : t('set.deletePerm')}
                  </button>
                  <button
                    onClick={() => setShowAccountDelete(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-stein/50 hover:text-waldboden rounded-lg transition-colors"
                  >
                    {t('btn.cancel')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* ── Feedback / Fehler melden ──────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
      >
        <FeedbackForm />
      </motion.div>

      {/* ── Credits ───────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-5"
      >
        <SectionTitle>{t('set.credits')}</SectionTitle>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Heart size={18} className="text-terracotta shrink-0" />
            <div>
              <p className="text-sm font-semibold text-waldboden">
                {t('set.devBy')}
              </p>
              <p className="text-xs text-stein/50">
                FIRST LEGO League 2025/26 – Saison UNEARTHED&#8480;
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-stein/50 mb-2">
              {t('set.supportedBy')}
            </p>
            <ul className="space-y-1.5">
              {SUPPORTERS.map((s) => (
                <li key={s} className="flex items-start gap-2 text-xs text-stein/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-terracotta/40 mt-1.5 shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 border-t border-sand-100">
            <p className="text-[10px] text-stein/30 text-center">
              ARDOC v1.0 · Built with React, Dexie.js, Tailwind CSS · PWA ready
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
