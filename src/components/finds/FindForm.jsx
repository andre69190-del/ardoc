import { useState, useCallback, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import {
  MapPin, Loader2, CheckCircle2, AlertCircle, Save, Pencil, Upload,
} from 'lucide-react';
import { compressImage } from '../../utils/imageCompression';
import { pushFind, updateFind } from '../../lib/syncService';
import db from '../../db';
import { generateInventoryNumber } from '../../utils/inventory';
import {
  FIND_TYPES, MATERIALS, CONDITIONS, STATUSES,
  COLORS, SURFACES, MUNSELL_SOILS, EPOCHS, FIND_CATEGORIES, CONTEXT_TYPES,
  isProfiMode,
} from '../../utils/constants';
import { useToast } from '../../context/ToastContext';
import { suggestMunsellFromImage } from '../../lib/munsell';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18n';
import { listMyGroups } from '../../lib/groupsService';
import { getCustomFieldDefs } from '../../utils/customFields';
import { suggestEpoch, suggestEpochAI } from '../../lib/datingSuggest';
import { isAiAvailable, suggestFromPhoto } from '../../lib/aiAssistant';
import { isCloudAiEnabled, cloudSuggestFromPhoto, isAnyAiAvailable, generateText } from '../../lib/cloudAi';
import PhotoCapture from './PhotoCapture';
import PhotoAiSuggest from './PhotoAiSuggest';
import FindClassify from './FindClassify';
import GnssReader from './GnssReader';
import { mergedList, isCustomValue } from '../../utils/customLists';
import ScanHelper from './ScanHelper';
import SketchPad from './SketchPad';
import LodLookup from './LodLookup';
import SpeechButton from '../shared/SpeechButton';
import OcrButton from '../shared/OcrButton';
import CustomSelect from '../shared/CustomSelect';

/**
 * FindForm – Vollständiges Funderfassungsformular für den Labor-Modus.
 * Zweispaltiges Layout auf Desktop, alle Felder verfügbar.
 *
 * @param {Object}   existingFind  – Vorhandener Fund zum Bearbeiten (optional)
 * @param {Function} onSaved       – Callback nach erfolgreichem Speichern
 */
export default function FindForm({ existingFind = null, onSaved }) {
  const toast = useToast();
  const { t, tv, lang } = useI18n();
  const tvOpts = (arr) => arr.map((v) => ({ value: v, label: tv(v) }));
  const allFinds = useLiveQuery(() => db.finds.toArray(), [], []);
  const [aiEpochBusy, setAiEpochBusy] = useState(false);
  const [aiPhotoBusy, setAiPhotoBusy] = useState(false);
  const [aiDescBusy, setAiDescBusy] = useState(false);
  const { isAuthenticated, isDemo } = useAuth();
  const isEdit = !!existingFind;
  const profi = isProfiMode();
  const freeText = !profi;

  // Gruppen (nur mit Konto): Fund optional einer Gruppe zuordnen
  const [groupId, setGroupId] = useState(existingFind?.groupId || '');
  const [myGroups, setMyGroups] = useState([]);
  // Veröffentlichen im öffentlichen Fundkatalog (nur mit Konto sinnvoll)
  const [isPublic, setIsPublic] = useState(existingFind?.isPublic || false);
  const canPublish = isAuthenticated && !isDemo;
  useEffect(() => {
    if (isAuthenticated && !isDemo) {
      listMyGroups().then(setMyGroups).catch(() => {});
    }
  }, [isAuthenticated, isDemo]);

  // ── Form State ───────────────────────────────
  const [invNumber, setInvNumber] = useState(existingFind?.inventoryNumber || '');
  const [siteName, setSiteName] = useState(existingFind?.siteName || '');
  const [context, setContext] = useState(existingFind?.context || '');
  const [contextType, setContextType] = useState(existingFind?.contextType || '');
  const [epoch, setEpoch] = useState(existingFind?.epoch || '');
  const [findCategory, setFindCategory] = useState(existingFind?.findCategory || '');
  const [findType, setFindType] = useState(existingFind?.findType || '');
  const [material, setMaterial] = useState(existingFind?.material || '');
  const [findDate, setFindDate] = useState(existingFind?.findDate || new Date().toISOString().slice(0, 10));
  const [finder, setFinder] = useState(existingFind?.finder || '');
  const [condition, setCondition] = useState(existingFind?.condition || '');
  const [status, setStatus] = useState(existingFind?.status || 'Erfasst');

  const [lengthMm, setLengthMm] = useState(existingFind?.lengthMm ?? '');
  const [widthMm, setWidthMm] = useState(existingFind?.widthMm ?? '');
  const [heightMm, setHeightMm] = useState(existingFind?.heightMm ?? '');
  const [weightG, setWeightG] = useState(existingFind?.weightG ?? '');

  const [color, setColor] = useState(existingFind?.color || '');
  const [surface, setSurface] = useState(existingFind?.surface || '');
  const [munsell, setMunsell] = useState(existingFind?.munsell || '');
  const [latitude, setLatitude] = useState(existingFind?.latitude ?? '');
  const [longitude, setLongitude] = useState(existingFind?.longitude ?? '');
  const [elevation, setElevation] = useState(existingFind?.elevation ?? '');
  // Lage-Genauigkeit (±m) und Mess-Methode (Paradata): womit wurde die
  // Position bestimmt und wie genau? Wichtig für die Bewertung der Fundlage.
  const [gpsAccuracy, setGpsAccuracy] = useState(existingFind?.gpsAccuracy ?? null);
  // Neue Funde mit der in den Einstellungen gewählten Standard-Methode vorbelegen.
  const [coordMethod, setCoordMethod] = useState(() => {
    if (existingFind) return existingFind.coordMethod || '';
    try { return localStorage.getItem('ardoc-default-coordmethod') || ''; } catch { return ''; }
  });
  // Koordinatensystem (CRS/EPSG) der eingetragenen Position.
  const [coordCrs, setCoordCrs] = useState(existingFind?.coordCrs || '');
  const [depth, setDepth] = useState(existingFind?.depth ?? '');
  const [quantity, setQuantity] = useState(existingFind?.quantity ?? '');
  const [datingMethod, setDatingMethod] = useState(existingFind?.datingMethod || '');
  const [datingCertainty, setDatingCertainty] = useState(existingFind?.datingCertainty || '');
  // Verbleib & Probe (R1), Befund-Verknüpfung (R6), benutzerdefinierte Felder (R5)
  const [storageLocation, setStorageLocation] = useState(existingFind?.storageLocation || '');
  // Anpassungen / Passscherben: verwandte Funde per Inventarnummer (Refits).
  const [joins, setJoins] = useState((existingFind?.joins || []).join(', '));
  const [isSample, setIsSample] = useState(existingFind?.isSample || false);
  const [sampleType, setSampleType] = useState(existingFind?.sampleType || '');
  const [contextId, setContextId] = useState(existingFind?.contextId || '');
  const [modelUrl, setModelUrl] = useState(existingFind?.modelUrl || '');
  const [contexts, setContexts] = useState([]);
  const [showSketch, setShowSketch] = useState(false);
  const [customDefs] = useState(() => getCustomFieldDefs());
  const [custom, setCustom] = useState(() => existingFind?.custom || {});
  useEffect(() => { db.contexts.toArray().then(setContexts).catch(() => {}); }, []);
  const setCustomVal = (k, v) => setCustom((p) => ({ ...p, [k]: v }));
  const [interpretation, setInterpretation] = useState(existingFind?.interpretation || '');
  // Paradata: Sicherheit der Deutung + alternative Deutung/Begründung.
  const [interpConfidence, setInterpConfidence] = useState(existingFind?.interpConfidence || '');
  const [interpAlt, setInterpAlt] = useState(existingFind?.interpAlt || '');
  const [notes, setNotes] = useState(existingFind?.notes || '');

  const [photos, setPhotos] = useState(existingFind?.photos || []);

  // UI state
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [gpsLoading, setGpsLoading] = useState(false);

  // Generate inventory number for new finds
  useEffect(() => {
    if (!isEdit && !invNumber) {
      generateInventoryNumber().then(setInvNumber);
    }
  }, [isEdit, invNumber]);

  // Reset material when findType changes
  useEffect(() => {
    if (!isEdit) {
      setMaterial('');
    }
  }, [findType, isEdit]);

  // Standardliste + projekteigene Werte (eigene mit „(eigen)" markiert).
  const clOpts = (cat, list) => mergedList(cat, list).map((v) => ({
    value: v,
    label: isCustomValue(cat, v) ? `${tv(v)} (${t('cl.mark')})` : tv(v),
  }));

  // Available materials for selected findType (inkl. eigener Materialien)
  const materialOptions = findType ? clOpts('material', MATERIALS[findType] || []) : [];

  // ── GPS ──────────────────────────────────────
  const fetchGPS = useCallback(() => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Math.round(pos.coords.latitude * 1000000) / 1000000);
        setLongitude(Math.round(pos.coords.longitude * 1000000) / 1000000);
        // Genauigkeit (±m) merken und Methode auf Handy-GPS setzen.
        const acc = pos.coords.accuracy;
        setGpsAccuracy(typeof acc === 'number' ? Math.round(acc * 10) / 10 : null);
        setCoordMethod('phone-gps');
        // Höhe übernehmen, falls das Gerät sie liefert und noch keine erfasst ist.
        if (typeof pos.coords.altitude === 'number' && !Number.isNaN(pos.coords.altitude)) {
          setElevation((prev) => (prev === '' || prev == null ? Math.round(pos.coords.altitude * 100) / 100 : prev));
        }
        setGpsLoading(false);
      },
      () => {
        toast.error(t('toast.gpsErr'));
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [toast]);

  // ── Speech ───────────────────────────────────
  const handleNoteSpeech = useCallback((text) => {
    setNotes((prev) => (prev ? `${prev} ${text}` : text));
  }, []);

  const handleInterpSpeech = useCallback((text) => {
    setInterpretation((prev) => (prev ? `${prev} ${text}` : text));
  }, []);

  // ── Validate ─────────────────────────────────
  const validate = useCallback(() => {
    const errs = {};
    if (!siteName.trim()) errs.siteName = true;
    if (!findType) errs.findType = true;
    if (!invNumber.trim()) errs.invNumber = true;
    return errs;
  }, [siteName, findType, invNumber]);

  // ── Save ─────────────────────────────────────
  const handleSave = useCallback(async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error(t('toast.required'));
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const parseNum = (v) => { const n = parseFloat(v); return isNaN(n) ? null : n; };

      const findData = {
        inventoryNumber: invNumber.trim(),
        siteName: siteName.trim(),
        context: context.trim(),
        contextType,
        findType,
        findCategory,
        epoch,
        material,
        findDate,
        finder: finder.trim(),
        condition,
        status,
        lengthMm: parseNum(lengthMm),
        widthMm: parseNum(widthMm),
        heightMm: parseNum(heightMm),
        weightG: parseNum(weightG),
        latitude: parseNum(latitude),
        longitude: parseNum(longitude),
        gpsAccuracy: gpsAccuracy == null ? null : parseNum(gpsAccuracy),
        coordMethod: coordMethod || '',
        coordCrs: coordCrs || '',
        elevation: parseNum(elevation),
        depth: parseNum(depth),
        quantity: parseNum(quantity),
        datingMethod,
        datingCertainty,
        storageLocation: storageLocation.trim(),
        joins: joins.split(',').map((s) => s.trim()).filter(Boolean),
        isSample,
        sampleType: isSample ? sampleType : '',
        contextId: contextId || null,
        modelUrl: modelUrl.trim(),
        custom,
        interpretation: interpretation.trim(),
        interpConfidence,
        interpAlt: interpAlt.trim(),
        color,
        surface,
        munsell: munsell.trim(),
        notes: notes.trim(),
        groupId: groupId || null,
        isPublic: canPublish ? isPublic : false,
        photos,
        updatedAt: now,
      };

      if (isEdit) {
        await db.finds.update(existingFind.id, findData);
        updateFind({ ...findData, id: existingFind.id, _supabaseId: existingFind._supabaseId });
        toast.success(`${t('word.find')} ${invNumber} ${t('toast.updated')}`);
      } else {
        // Dubletten-Prüfung: Inventarnummer sollte eindeutig sein.
        if (findData.inventoryNumber) {
          const dup = await db.finds.where('inventoryNumber').equals(findData.inventoryNumber).count();
          if (dup > 0) {
            toast.error(`${t('form.invNumber')} ${findData.inventoryNumber} ${t('toast.dupExists')}`);
            setErrors((p) => ({ ...p, invNumber: true }));
            setSaving(false);
            return;
          }
        }
        findData.createdAt = now;
        const newId = await db.finds.add(findData);
        pushFind({ ...findData, id: newId });
        toast.success(`${t('word.find')} ${invNumber} ${t('toast.saved')}`);
      }

      onSaved?.();

      // Reset for new entry
      if (!isEdit) {
        const nextInv = await generateInventoryNumber();
        setInvNumber(nextInv);
        setContext('');
        setContextType('');
        setFindType('');
        setFindCategory('');
        setEpoch('');
        setMaterial('');
        setCondition('');
        setLengthMm('');
        setWidthMm('');
        setHeightMm('');
        setWeightG('');
        setColor('');
        setSurface('');
        setInterpretation('');
        setInterpConfidence('');
        setInterpAlt('');
        setNotes('');
        setPhotos([]);
        setErrors({});
      }
    } catch (err) {
      console.error('[ARDOC] Save error:', err);
      toast.error(t('toast.saveErr'));
    } finally {
      setSaving(false);
    }
  }, [
    validate, invNumber, siteName, context, findType, material,
    findDate, finder, condition, status, lengthMm, widthMm, heightMm,
    weightG, latitude, longitude, gpsAccuracy, coordMethod, coordCrs, elevation, depth, quantity, datingMethod, datingCertainty,
    storageLocation, joins, isSample, sampleType, contextId, modelUrl, custom, interpretation, interpConfidence, interpAlt, color, surface, munsell,
    notes, photos, groupId, isPublic, canPublish, isEdit, existingFind, toast, onSaved,
  ]);

  // ── Helpers ──────────────────────────────────
  const fieldClass = (name) =>
    `input ${errors[name] ? 'border-error ring-2 ring-error/20' : ''}`;

  const Label = ({ children, required }) => (
    <label className="block text-sm font-medium text-waldboden mb-1">
      {children} {required && <span className="text-error">*</span>}
    </label>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* ── ZWEI SPALTEN ───────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5">
        {/* ════════ LINKE SPALTE: Identifikation ════════ */}
        <div className="space-y-4">
          <h3 className="font-serif text-lg text-waldboden border-b border-sand/40 pb-2">
            {t('form.sec.id')}
          </h3>

          {/* Inventarnummer */}
          <div>
            <Label required>{t('form.invNumber')}</Label>
            <input
              type="text"
              value={invNumber}
              onChange={(e) => { setInvNumber(e.target.value); setErrors((p) => ({ ...p, invNumber: false })); }}
              className={fieldClass('invNumber')}
              placeholder="ARDOC-2025-0001"
            />
          </div>

          {/* Grabungsname */}
          <div>
            <Label required>{t('form.siteName')}</Label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => { setSiteName(e.target.value); setErrors((p) => ({ ...p, siteName: false })); }}
              className={fieldClass('siteName')}
              placeholder={t('form.siteName.ph')}
            />
          </div>

          {/* Gruppe (nur mit Konto und vorhandenen Gruppen) */}
          {myGroups.length > 0 && (
            <div>
              <Label>{t('form.group')}</Label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="input"
              >
                <option value="">{t('form.group.private')}</option>
                {myGroups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
              <p className="text-[11px] text-stein/50 mt-1">
                {t('form.group.hint')}
              </p>
            </div>
          )}

          {/* Öffentlich im Katalog */}
          {canPublish && (
            <div>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-terracotta"
                />
                <span>
                  <span className="text-sm text-waldboden">{t('form.publish')}</span>
                  <span className="block text-[11px] text-stein/50">
                    {t('form.publish.hint')}
                  </span>
                </span>
              </label>
            </div>
          )}

          {/* Befund */}
          <div>
            <Label>{t('form.context')}</Label>
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="input"
              placeholder={t('form.context.ph')}
            />
          </div>

          {/* Befundtyp (nur Profi) */}
          {profi && (
            <div>
              <Label>{t('form.contextType')}</Label>
              <CustomSelect
                value={contextType}
                onChange={setContextType}
                options={clOpts('contextType', CONTEXT_TYPES)}
                placeholder={t('form.contextType.ph')}
                allowFreeText={freeText}
              />
            </div>
          )}

          {/* Fundtyp */}
          <div>
            <Label required>{t('form.findType')}</Label>
            <CustomSelect
              value={findType}
              onChange={(v) => { setFindType(v); setErrors((p) => ({ ...p, findType: false })); }}
              options={clOpts('findType', FIND_TYPES)}
              placeholder={t('form.choose')}
              error={!!errors.findType}
              allowFreeText={freeText}
            />
          </div>

          {/* Fundgattung (nur Profi) */}
          {profi && (
            <div>
              <Label>{t('form.findCategory')}</Label>
              <CustomSelect
                value={findCategory}
                onChange={setFindCategory}
                options={tvOpts(FIND_CATEGORIES)}
                placeholder={t('form.findCategory.ph')}
              />
            </div>
          )}

          {/* Material */}
          <div>
            <Label>{t('form.material')}</Label>
            <CustomSelect
              value={material}
              onChange={setMaterial}
              options={materialOptions}
              placeholder={findType ? t('form.choose') : t('form.material.locked')}
              disabled={!findType}
              allowFreeText={freeText}
            />
          </div>

          {/* Funddatum */}
          <div>
            <Label>{t('form.findDate')}</Label>
            <input
              type="date"
              value={findDate}
              onChange={(e) => setFindDate(e.target.value)}
              className="input"
            />
          </div>

          {/* Finder:in */}
          <div>
            <Label>{t('form.finder')}</Label>
            <input
              type="text"
              value={finder}
              onChange={(e) => setFinder(e.target.value)}
              className="input"
              placeholder={t('form.finder.ph')}
            />
          </div>
        </div>

        {/* ════════ RECHTE SPALTE: Beschreibung ════════ */}
        <div className="space-y-4">
          <h3 className="font-serif text-lg text-waldboden border-b border-sand/40 pb-2">
            {t('form.sec.desc')}
          </h3>

          {/* Erhaltungszustand */}
          <div>
            <Label>{t('form.condition')}</Label>
            <CustomSelect
              value={condition}
              onChange={setCondition}
              options={clOpts('condition', CONDITIONS)}
              placeholder={t('form.choose')}
              allowFreeText={freeText}
            />
          </div>

          {/* Epoche / Datierung (Profi) */}
          {profi && (
            <div>
              <Label>{t('form.epoch')}</Label>
              <CustomSelect
                value={epoch}
                onChange={setEpoch}
                options={tvOpts(EPOCHS)}
                placeholder={t('form.epoch.ph')}
                allowFreeText
              />
              {!epoch && (() => {
                const sug = suggestEpoch({ material, findType, findCategory }, allFinds, siteName);
                if (!sug) return null;
                return (
                  <button
                    type="button"
                    onClick={() => setEpoch(sug.epoch)}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-bernstein-700 bg-bernstein/10 hover:bg-bernstein/20 px-2.5 py-1 rounded-full transition-colors"
                    title={t(`date.reason.${sug.reason}`)}
                  >
                    💡 {t('date.suggest')}: <span className="font-semibold">{tv(sug.epoch)}</span> · {t('date.apply')}
                  </button>
                );
              })()}
              {!epoch && isAiAvailable() && (
                <button
                  type="button"
                  disabled={aiEpochBusy}
                  onClick={async () => {
                    setAiEpochBusy(true);
                    try {
                      const r = await suggestEpochAI({ material, findType, findCategory, surface, interpretation }, lang);
                      if (r?.epoch) setEpoch(r.epoch);
                    } finally { setAiEpochBusy(false); }
                  }}
                  className="mt-1.5 ml-2 inline-flex items-center gap-1.5 text-xs text-info-700 bg-info/10 hover:bg-info/20 px-2.5 py-1 rounded-full transition-colors disabled:opacity-60"
                  title={t('date.reason.ai')}
                >
                  🤖 {aiEpochBusy ? t('date.aiBusy') : t('date.aiSuggest')}
                </button>
              )}
              <LodLookup term={epoch} />
            </div>
          )}

          {/* Maße */}
          <div>
            <Label>{t('form.dimensions')}</Label>
            <div className="grid grid-cols-4 gap-2">
              <input
                type="number"
                value={lengthMm}
                onChange={(e) => setLengthMm(e.target.value)}
                className="input text-center"
                placeholder="L"
                min="0"
                step="0.1"
              />
              <input
                type="number"
                value={widthMm}
                onChange={(e) => setWidthMm(e.target.value)}
                className="input text-center"
                placeholder="B"
                min="0"
                step="0.1"
              />
              <input
                type="number"
                value={heightMm}
                onChange={(e) => setHeightMm(e.target.value)}
                className="input text-center"
                placeholder="H"
                min="0"
                step="0.1"
              />
              <input
                type="number"
                value={weightG}
                onChange={(e) => setWeightG(e.target.value)}
                className="input text-center"
                placeholder="g"
                min="0"
                step="0.1"
              />
            </div>
            <div className="grid grid-cols-4 gap-2 mt-1">
              <span className="text-[10px] text-stein/50 text-center">{t('form.length')}</span>
              <span className="text-[10px] text-stein/50 text-center">{t('form.width')}</span>
              <span className="text-[10px] text-stein/50 text-center">{t('form.height')}</span>
              <span className="text-[10px] text-stein/50 text-center">{t('form.weight')}</span>
            </div>
          </div>

          {/* Farbe */}
          <div>
            <Label>{t('form.color')}</Label>
            <CustomSelect
              value={color}
              onChange={setColor}
              options={tvOpts(COLORS)}
              placeholder={t('form.choose')}
              allowFreeText={freeText}
            />
          </div>

          {/* Oberfläche */}
          <div>
            <Label>{t('form.surface')}</Label>
            <CustomSelect
              value={surface}
              onChange={setSurface}
              options={tvOpts(SURFACES)}
              placeholder={t('form.choose')}
              allowFreeText={freeText}
            />
          </div>

          {/* Munsell-Bodenfarbe (strukturiert) */}
          <div>
            <Label>{t('form.munsell')}</Label>
            <CustomSelect
              value={munsell}
              onChange={setMunsell}
              options={tvOpts(MUNSELL_SOILS)}
              placeholder={t('form.munsell.ph')}
              allowFreeText
            />
            <button
              type="button"
              disabled={!photos.length}
              onClick={async () => {
                if (!photos.length) { toast.error(t('ai.munsell.none')); return; }
                try {
                  const r = await suggestMunsellFromImage(photos[0].dataUrl);
                  if (r) { setMunsell(r.label); toast.success(`${t('ai.munsell.suggested')}: ${r.label}`); }
                  else toast.error(t('ai.munsell.fail'));
                } catch { toast.error(t('ai.munsell.fail')); }
              }}
              className="mt-1.5 text-xs text-terracotta hover:underline disabled:opacity-40 disabled:no-underline"
            >
              {t('ai.munsell.btn')}
            </button>
          </div>

          {/* Koordinaten */}
          <div>
            <Label>{t('form.coords')}</Label>
            <div className="flex gap-2">
              <input
                type="number"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="input flex-1"
                placeholder={t('form.lat')}
                step="0.000001"
              />
              <input
                type="number"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="input flex-1"
                placeholder={t('form.lng')}
                step="0.000001"
              />
              <button
                type="button"
                onClick={fetchGPS}
                disabled={gpsLoading}
                className="btn-secondary px-3 shrink-0"
                title={t('form.gps')}
              >
                {gpsLoading ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
              </button>
            </div>
            <GnssReader onCoords={(la, lo) => { setLatitude(la); setLongitude(lo); setCoordMethod('rtk-gnss'); setGpsAccuracy(null); }} />

            {/* Genauigkeit (±m) + Mess-Methode – Paradata zur Fundlage */}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {gpsAccuracy != null && (
                <span
                  className={`text-xs px-2 py-1 rounded-lg font-medium ${
                    gpsAccuracy <= 2 ? 'bg-success/10 text-success'
                      : gpsAccuracy <= 10 ? 'bg-bernstein/10 text-bernstein'
                      : 'bg-error/10 text-error'
                  }`}
                  title={t('form.accuracyHint')}
                >
                  ±{gpsAccuracy} m · {gpsAccuracy <= 2 ? t('form.acc.good') : gpsAccuracy <= 10 ? t('form.acc.ok') : t('form.acc.poor')}
                </span>
              )}
              <select
                value={coordMethod}
                onChange={(e) => setCoordMethod(e.target.value)}
                className="input text-sm py-1.5 flex-1 min-w-[160px]"
                title={t('form.coordMethod')}
              >
                <option value="">{t('form.coordMethod')}…</option>
                <option value="phone-gps">{t('coordm.phone')}</option>
                <option value="rtk-gnss">{t('coordm.rtk')}</option>
                <option value="total-station">{t('coordm.total')}</option>
                <option value="local-grid">{t('coordm.grid')}</option>
                <option value="photo-exif">{t('coordm.exif')}</option>
                <option value="manual">{t('coordm.manual')}</option>
              </select>
              <select
                value={coordCrs}
                onChange={(e) => setCoordCrs(e.target.value)}
                className="input text-sm py-1.5 flex-1 min-w-[160px]"
                title={t('form.crs')}
              >
                <option value="">{t('form.crs')}…</option>
                <option value="EPSG:4326">WGS84 (EPSG:4326)</option>
                <option value="EPSG:25832">ETRS89 / UTM 32N (EPSG:25832)</option>
                <option value="EPSG:25833">ETRS89 / UTM 33N (EPSG:25833)</option>
                <option value="EPSG:31467">Gauß-Krüger 3 (EPSG:31467)</option>
                <option value="local">{t('form.crsLocal')}</option>
              </select>
            </div>
            <p className="text-[11px] text-stein/55 mt-1.5 leading-relaxed">{t('form.accuracyExplain')}</p>
          </div>

          {/* Vertikale Einmessung (Fundlage) */}
          <div>
            <Label>{t('form.vertical')}</Label>
            <div className="flex gap-2">
              <input
                type="number"
                value={elevation}
                onChange={(e) => setElevation(e.target.value)}
                className="input flex-1"
                placeholder={t('form.elevation')}
                step="0.01"
              />
              <input
                type="number"
                value={depth}
                onChange={(e) => setDepth(e.target.value)}
                className="input flex-1"
                placeholder={t('form.depth')}
                step="0.1"
              />
            </div>
          </div>

          {/* Stückzahl (Mengenfund) */}
          <div>
            <Label>{t('form.quantity')}</Label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="input"
              placeholder={t('form.quantity.ph')}
              min="1"
              step="1"
            />
          </div>

          {/* Datierung */}
          <div>
            <Label>{t('form.dating')}</Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <select value={datingMethod} onChange={(e) => setDatingMethod(e.target.value)} className="input flex-1">
                <option value="">{t('form.dating.method')}</option>
                <option value="typologisch">{t('form.dating.m.typo')}</option>
                <option value="stratigraphisch">{t('form.dating.m.strat')}</option>
                <option value="¹⁴C">{t('form.dating.m.c14')}</option>
                <option value="historisch">{t('form.dating.m.hist')}</option>
                <option value="Sonstiges">{t('form.dating.m.other')}</option>
              </select>
              <select value={datingCertainty} onChange={(e) => setDatingCertainty(e.target.value)} className="input flex-1">
                <option value="">{t('form.dating.certainty')}</option>
                <option value="gesichert">{t('form.dating.c.secure')}</option>
                <option value="wahrscheinlich">{t('form.dating.c.probable')}</option>
                <option value="vermutet">{t('form.dating.c.assumed')}</option>
              </select>
            </div>
          </div>

          {/* Befund (Stratigraphie) */}
          {contexts.length > 0 && (
            <div>
              <Label>{t('form.contextStrat')}</Label>
              <select value={contextId} onChange={(e) => setContextId(e.target.value)} className="input">
                <option value="">{t('form.contextStrat.none')}</option>
                {contexts.map((ctx) => (
                  <option key={ctx.id} value={ctx.id}>{ctx.number || ctx.type}{ctx.type && ctx.number ? ` (${ctx.type})` : ''}</option>
                ))}
              </select>
            </div>
          )}

          {/* Verbleib & Probe */}
          <div>
            <Label>{t('form.storage')}</Label>
            <input type="text" value={storageLocation} onChange={(e) => setStorageLocation(e.target.value)}
              className="input" placeholder={t('form.storage.ph')} />
          </div>
          {/* Anpassungen / Passscherben (Refits) */}
          <div>
            <Label>{t('form.joins')}</Label>
            <input type="text" value={joins} onChange={(e) => setJoins(e.target.value)}
              className="input" placeholder={t('form.joins.ph')} title={t('form.joins.hint')} />
            <p className="text-[11px] text-stein/50 mt-1">{t('form.joins.hint')}</p>
          </div>
          <div>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={isSample} onChange={(e) => setIsSample(e.target.checked)} className="w-4 h-4 accent-terracotta" />
              <span className="text-sm text-waldboden">{t('form.sample')}</span>
            </label>
            {isSample && (
              <select value={sampleType} onChange={(e) => setSampleType(e.target.value)} className="input mt-2">
                <option value="">{t('form.sampleType')}</option>
                <option value="Boden">{t('form.sample.soil')}</option>
                <option value="Holzkohle (¹⁴C)">{t('form.sample.charcoal')}</option>
                <option value="Dendrochronologie">{t('form.sample.dendro')}</option>
                <option value="Sediment">{t('form.sample.sediment')}</option>
                <option value="Mikromorphologie">{t('form.sample.micromorph')}</option>
                <option value="Schlämmprobe">{t('form.sample.flotation')}</option>
                <option value="Botanik (Makroreste)">{t('form.sample.botany')}</option>
                <option value="Pollen">{t('form.sample.pollen')}</option>
                <option value="Knochen">{t('form.sample.bone')}</option>
                <option value="Anthropologie">{t('form.sample.anthro')}</option>
                <option value="OSL/TL">{t('form.sample.osl')}</option>
                <option value="Chemie/pH">{t('form.sample.chem')}</option>
                <option value="Sonstiges">{t('form.sample.other')}</option>
              </select>
            )}
          </div>

          {/* 3D-Modell: Link oder GLB/glTF-Upload + Scan-Helfer */}
          <ScanHelper value={modelUrl} onChange={setModelUrl} />

          {/* Benutzerdefinierte Felder (projektspezifisch) */}
          {customDefs.length > 0 && (
            <div className="space-y-3">
              {customDefs.map((f) => (
                <div key={f.key}>
                  <Label>{f.label}</Label>
                  <input
                    type={f.type === 'number' ? 'number' : 'text'}
                    value={custom[f.key] ?? ''}
                    onChange={(e) => setCustomVal(f.key, e.target.value)}
                    className="input"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Interpretation */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <Label>{t('form.interpretation')}</Label>
              <div className="flex items-center gap-3">
                {isAnyAiAvailable() && (
                  <button
                    type="button"
                    disabled={aiDescBusy}
                    onClick={async () => {
                      setAiDescBusy(true);
                      try {
                        const merkmale = [
                          findType && `Fundtyp: ${findType}`,
                          material && `Material: ${material}`,
                          findCategory && `Gattung: ${findCategory}`,
                          [lengthMm, widthMm, heightMm].some(Boolean) && `Maße (mm): L ${lengthMm || '?'} × B ${widthMm || '?'} × H ${heightMm || '?'}`,
                          weightG && `Gewicht: ${weightG} g`,
                          color && `Farbe: ${color}`,
                          surface && `Oberfläche: ${surface}`,
                          condition && `Erhaltung: ${condition}`,
                          epoch && `Epoche: ${epoch}`,
                        ].filter(Boolean).join('; ');
                        if (!merkmale) { toast.info?.(t('desc.needFields')); return; }
                        const prompt = lang === 'en'
                          ? `Write a concise, factual archaeological find description (2–3 sentences) from these attributes. Do not invent details. Attributes: ${merkmale}`
                          : `Schreibe eine sachliche, kurze archäologische Fundbeschreibung (2–3 Sätze) aus diesen Angaben. Erfinde keine Details. Angaben: ${merkmale}`;
                        const out = await generateText(prompt, lang);
                        const text = (out || '').trim();
                        if (text) setInterpretation((prev) => (prev ? `${prev}\n${text}` : text));
                        else toast.info?.(t('desc.failed'));
                      } catch { toast.error?.(t('desc.failed')); }
                      finally { setAiDescBusy(false); }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-info-700 hover:text-info-700/80 disabled:opacity-60"
                    title={t('desc.hint')}
                  >
                    🤖 {aiDescBusy ? t('desc.busy') : t('desc.generate')}
                  </button>
                )}
                <SpeechButton onResult={handleInterpSpeech} />
              </div>
            </div>
            <textarea
              value={interpretation}
              onChange={(e) => setInterpretation(e.target.value)}
              className="input resize-none"
              rows={2}
              placeholder={t('form.interpretation.ph')}
            />
            <FindClassify
              photos={photos}
              onApply={(text) => setInterpretation((prev) => (prev ? `${prev}\n${text}` : text))}
            />
            {/* Paradata: dokumentiert den Deutungsprozess (Sicherheit + Alternative) */}
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <Label>{t('form.interpConfidence')}</Label>
                <select
                  value={interpConfidence}
                  onChange={(e) => setInterpConfidence(e.target.value)}
                  className="input"
                >
                  <option value="">{t('form.interpConfidence.ph')}</option>
                  <option value="sicher">{t('form.conf.high')}</option>
                  <option value="wahrscheinlich">{t('form.conf.med')}</option>
                  <option value="unsicher">{t('form.conf.low')}</option>
                </select>
              </div>
              <div>
                <Label>{t('form.interpAlt')}</Label>
                <input
                  type="text"
                  value={interpAlt}
                  onChange={(e) => setInterpAlt(e.target.value)}
                  className="input"
                  placeholder={t('form.interpAlt.ph')}
                />
              </div>
            </div>
          </div>

          {/* Bemerkungen */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <Label>{t('form.notes')}</Label>
              <div className="flex items-center gap-3">
                <OcrButton onResult={handleNoteSpeech} />
                <SpeechButton onResult={handleNoteSpeech} />
              </div>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input resize-none"
              rows={3}
              placeholder={t('form.notes.ph')}
            />
          </div>

          {/* Status */}
          <div>
            <Label>{t('form.status')}</Label>
            <CustomSelect
              value={status}
              onChange={setStatus}
              options={tvOpts(STATUSES)}
            />
          </div>
        </div>
      </div>

      {/* ── FOTOS (volle Breite) ───────────────── */}
      <div>
        <h3 className="font-serif text-lg text-waldboden border-b border-sand/40 pb-2 mb-3">
          {t('form.sec.photos')}
        </h3>
        <div className="mb-3">
          {!showSketch ? (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setShowSketch(true)}
                className="btn-secondary text-sm flex items-center gap-1.5">
                <Pencil size={15} /> {t('form.sketch')}
              </button>
              <label className="btn-secondary text-sm flex items-center gap-1.5 cursor-pointer">
                <Upload size={15} /> {t('form.drawing')}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const dataUrl = await compressImage(file, { maxSize: 1600, quality: 0.8 });
                      setPhotos([...photos, { label: t('form.drawing.label'), dataUrl }]);
                      toast.success(t('toast.drawingAdded'));
                    } catch {
                      toast.error(t('toast.saveErr'));
                    }
                  }}
                />
              </label>
            </div>
          ) : (
            <SketchPad
              onCancel={() => setShowSketch(false)}
              onSave={(dataUrl) => {
                setPhotos([...photos, { label: t('form.sketch.label'), dataUrl }]);
                setShowSketch(false);
                toast.success(t('toast.sketchAdded'));
              }}
            />
          )}
          <p className="mt-1.5 text-xs text-stein/50">{t('form.drawing.hint')}</p>
        </div>
        <PhotoCapture
          photos={photos}
          onPhotosChange={setPhotos}
          onGpsDetected={(lat, lng) => {
            if (latitude === '' && longitude === '') {
              setLatitude(lat);
              setLongitude(lng);
              setCoordMethod('photo-exif');
              toast.success(t('toast.gpsFromPhoto'));
            }
          }}
        />
        {photos.length > 0 && (
          <PhotoAiSuggest
            dataUrl={photos[0].dataUrl}
            onResult={(r) => {
              if (r.findType && !findType) setFindType(r.findType);
              if (r.material && !material) setMaterial(r.material);
              if (r.epoch && !epoch) setEpoch(r.epoch);
            }}
          />
        )}
      </div>

      {/* ── SPEICHERN ──────────────────────────── */}
      <div className="flex items-center justify-between pt-4 border-t border-sand/40">
        {Object.keys(errors).length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-error text-sm flex items-center gap-1"
          >
            <AlertCircle size={14} />
            {t('form.required')}
          </motion.p>
        )}
        <div className="flex-1" />
        <motion.button
          type="button"
          onClick={handleSave}
          disabled={saving}
          whileTap={{ scale: 0.98 }}
          className="btn-primary py-3 px-8 text-base"
        >
          {saving ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Save size={20} />
          )}
          {isEdit ? t('form.update') : t('form.save')}
        </motion.button>
      </div>
    </div>
  );
}
