import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin, Loader2, CheckCircle2, AlertCircle,
} from 'lucide-react';
import db from '../../db';
import { generateInventoryNumber } from '../../utils/inventory';
import { FIND_TYPES, CONDITIONS, isProfiMode } from '../../utils/constants';
import { useToast } from '../../context/ToastContext';
import { pushFind } from '../../lib/syncService';
import { useI18n } from '../../i18n/i18n';
import PhotoCapture from './PhotoCapture';
import PhotoAiSuggest from './PhotoAiSuggest';
import SpeechButton from '../shared/SpeechButton';
import OcrButton from '../shared/OcrButton';

// ── Fundtyp-Buttons mit Emojis ────────────────────
const FIND_TYPE_BUTTONS = [
  { type: 'Keramik',      emoji: '🏺', color: 'bg-terracotta/10 border-terracotta/30 text-terracotta-700' },
  { type: 'Metall',       emoji: '⚔️',  color: 'bg-bernstein/10 border-bernstein/30 text-bernstein-700' },
  { type: 'Knochen',      emoji: '🦴', color: 'bg-sand/40 border-sand text-waldboden' },
  { type: 'Stein',        emoji: '🪨', color: 'bg-stein/10 border-stein/30 text-stein-700' },
  { type: 'Glas',         emoji: '🔮', color: 'bg-info/10 border-info/30 text-info-700' },
  { type: 'Baumaterial',  emoji: '🧱', color: 'bg-terracotta/5 border-terracotta/20 text-terracotta-600' },
  { type: 'Organisch',    emoji: '🌿', color: 'bg-success/10 border-success/30 text-success-700' },
  { type: 'Sonstiges',    emoji: '❓', color: 'bg-kalkstein border-sand text-stein' },
];

// ── Erhaltungszustands-Buttons ─────────────────────
const CONDITION_BUTTONS = [
  { value: 'Vollständig',      emoji: '✅', labelKey: 'qc.cond.full' },
  { value: 'Gut erhalten',     emoji: '👍', labelKey: 'qc.cond.good' },
  { value: 'Fragmentiert',     emoji: '🔶', labelKey: 'qc.cond.frag' },
  { value: 'Stark beschädigt', emoji: '⚠️',  labelKey: 'qc.cond.dmg' },
];

const LS_SITE_KEY = 'ardoc-last-site';
const LS_FINDER_KEY = 'ardoc-last-finder';

function getStored(key) {
  try { return localStorage.getItem(key) || ''; } catch { return ''; }
}

/**
 * QuickCapture – Schnellerfassung im Feld-Modus.
 * Optimiert für Geschwindigkeit und Touch-Bedienung mit Handschuhen.
 */
export default function QuickCapture() {
  const toast = useToast();
  const { t, tv } = useI18n();

  // Form state
  const [photos, setPhotos] = useState([]);
  const [siteName, setSiteName] = useState(() => getStored(LS_SITE_KEY));
  const [context, setContext] = useState('');
  const [findType, setFindType] = useState('');
  const [finder, setFinder] = useState(() => getStored(LS_FINDER_KEY));
  const [condition, setCondition] = useState('');
  const [notes, setNotes] = useState('');

  // GPS state
  const [gps, setGps] = useState(null);       // { lat, lng } or null
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // Save state
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // ── GPS ──────────────────────────────────────
  const fetchGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError(t('qc.gpsUnavail'));
      return;
    }
    setGpsLoading(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({
          lat: Math.round(pos.coords.latitude * 1000000) / 1000000,
          lng: Math.round(pos.coords.longitude * 1000000) / 1000000,
          accuracy: typeof pos.coords.accuracy === 'number' ? Math.round(pos.coords.accuracy * 10) / 10 : null,
        });
        setGpsLoading(false);
      },
      (err) => {
        setGpsError(t('qc.posUnavail'));
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  // ── Speech-to-text for notes ─────────────────
  const handleSpeechResult = useCallback((text) => {
    setNotes((prev) => (prev ? `${prev} ${text}` : text));
  }, []);

  // ── Validate ─────────────────────────────────
  const validate = useCallback(() => {
    const errs = {};
    if (!siteName.trim()) errs.siteName = true;
    if (!findType) errs.findType = true;
    return errs;
  }, [siteName, findType]);

  // ── Save ─────────────────────────────────────
  const handleSave = useCallback(async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error(t('qc.required'));
      return;
    }

    setSaving(true);
    try {
      const invNumber = await generateInventoryNumber();
      const now = new Date().toISOString();
      const today = now.slice(0, 10);

      // Persist last-used values
      try {
        localStorage.setItem(LS_SITE_KEY, siteName.trim());
        if (finder.trim()) localStorage.setItem(LS_FINDER_KEY, finder.trim());
      } catch {}

      const findData = {
        inventoryNumber: invNumber,
        siteName: siteName.trim(),
        context: context.trim(),
        findType,
        material: '',
        findDate: today,
        finder: finder.trim(),
        condition: condition || 'Fragmentiert',
        status: 'Erfasst',
        lengthMm: null,
        widthMm: null,
        heightMm: null,
        weightG: null,
        latitude: gps?.lat ?? null,
        longitude: gps?.lng ?? null,
        // Position-Methode: bei GPS-Abruf „Handy-GPS", sonst die in den
        // Einstellungen gewählte Standard-Methode (z.B. Tachymeter).
        coordMethod: gps ? 'phone-gps' : ((() => { try { return localStorage.getItem('ardoc-default-coordmethod') || ''; } catch { return ''; } })()),
        gpsAccuracy: gps?.accuracy ?? null,
        interpretation: '',
        color: '',
        surface: '',
        notes: notes.trim(),
        photos,
        createdAt: now,
        updatedAt: now,
      };
      const newId = await db.finds.add(findData);
      pushFind({ ...findData, id: newId });

      toast.success(`${t('word.find')} ${invNumber} ${t('toast.saved')}`);

      // Reset form (keep siteName and finder)
      setPhotos([]);
      setContext('');
      setFindType('');
      setCondition('');
      setNotes('');
      setErrors({});
    } catch (err) {
      console.error('[ARDOC] Save error:', err);
      toast.error(t('toast.saveErr'));
    } finally {
      setSaving(false);
    }
  }, [validate, siteName, context, findType, finder, condition, notes, photos, gps, toast]);

  return (
    <div className="px-4 py-4 space-y-5 max-w-lg mx-auto">
      {/* ── FOTOS ──────────────────────────────── */}
      <section>
        <h2 className="font-serif text-lg text-waldboden mb-2">{t('qc.photos')}</h2>
        <PhotoCapture
          photos={photos}
          onPhotosChange={setPhotos}
          guided
          compact
        />
        {photos.length > 0 && (
          <PhotoAiSuggest
            dataUrl={photos[0].dataUrl}
            onResult={(r) => {
              if (r.findType && !findType) { setFindType(r.findType); setErrors((p) => ({ ...p, findType: false })); }
              const extra = [r.material && `Material: ${r.material}`, r.epoch && `Epoche: ${r.epoch}`].filter(Boolean).join(', ');
              if (extra) setNotes((prev) => (prev ? `${prev}\n${extra}` : extra));
            }}
          />
        )}
      </section>

      {/* ── GRABUNGSNAME ───────────────────────── */}
      <section>
        <label className="block text-sm font-medium text-waldboden mb-1.5">
          {t('form.siteName')} <span className="text-error">*</span>
        </label>
        <input
          type="text"
          value={siteName}
          onChange={(e) => { setSiteName(e.target.value); setErrors((p) => ({ ...p, siteName: false })); }}
          placeholder={t('form.siteName.ph')}
          className={`input text-base py-3 ${errors.siteName ? 'border-error ring-2 ring-error/20' : ''}`}
        />
      </section>

      {/* ── BEFUND / SCHICHT ───────────────────── */}
      <section>
        <label className="block text-sm font-medium text-waldboden mb-1.5">
          {t('form.context')}
        </label>
        <input
          type="text"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder={t('form.context.ph')}
          className="input text-base py-3"
        />
      </section>

      {/* ── FUNDTYP ────────────────────────────── */}
      <section>
        <label className="block text-sm font-medium text-waldboden mb-2">
          {t('form.findType')} <span className="text-error">*</span>
        </label>
        <div className={`grid grid-cols-4 gap-2 ${errors.findType ? 'ring-2 ring-error/20 rounded-2xl p-1' : ''}`}>
          {FIND_TYPE_BUTTONS.map(({ type, emoji, color }) => (
            <motion.button
              key={type}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => { setFindType(type); setErrors((p) => ({ ...p, findType: false })); }}
              className={`flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
                findType === type
                  ? `${color} border-current shadow-card`
                  : 'bg-white border-sand/50 text-stein hover:border-sand'
              }`}
            >
              <span className="text-2xl">{emoji}</span>
              <span>{tv(type)}</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ── FINDER:IN ──────────────────────────── */}
      <section>
        <label className="block text-sm font-medium text-waldboden mb-1.5">
          {t('form.finder')}
        </label>
        <input
          type="text"
          value={finder}
          onChange={(e) => setFinder(e.target.value)}
          placeholder="Name"
          className="input text-base py-3"
        />
      </section>

      {/* ── ERHALTUNGSZUSTAND ──────────────────── */}
      <section>
        <label className="block text-sm font-medium text-waldboden mb-2">
          {t('form.condition')}
        </label>
        <div className="grid grid-cols-4 gap-2">
          {CONDITION_BUTTONS.map(({ value, emoji, labelKey }) => (
            <motion.button
              key={value}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setCondition(value)}
              className={`flex flex-col items-center gap-0.5 py-2.5 rounded-xl border-2 transition-all text-xs font-medium ${
                condition === value
                  ? 'bg-success/10 border-success/40 text-success-700 shadow-card'
                  : 'bg-white border-sand/50 text-stein hover:border-sand'
              }`}
            >
              <span className="text-lg">{emoji}</span>
              <span>{t(labelKey)}</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ── NOTIZEN + SPRACHEINGABE ────────────── */}
      <section>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-waldboden">
            {t('qc.notes')}
          </label>
          <div className="flex items-center gap-3">
            <OcrButton onResult={handleSpeechResult} large />
            <SpeechButton onResult={handleSpeechResult} large />
          </div>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('qc.notes.ph')}
          rows={3}
          className="input text-base py-3 resize-none"
        />
      </section>

      {/* ── GPS ────────────────────────────────── */}
      <section>
        <button
          type="button"
          onClick={fetchGPS}
          disabled={gpsLoading}
          className="btn-secondary w-full py-3 text-base"
        >
          {gpsLoading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <MapPin size={18} />
          )}
          {gps
            ? `📍 ${gps.lat}, ${gps.lng}${gps.accuracy != null ? ` (±${gps.accuracy} m)` : ''}`
            : gpsError
              ? gpsError
              : t('qc.gps')
          }
        </button>
      </section>

      {/* ── SPEICHERN ──────────────────────────── */}
      <section className="pb-4">
        <motion.button
          type="button"
          onClick={handleSave}
          disabled={saving}
          whileTap={{ scale: 0.98 }}
          className="btn-primary w-full py-4 text-lg"
        >
          {saving ? (
            <Loader2 size={22} className="animate-spin" />
          ) : (
            <CheckCircle2 size={22} />
          )}
          {t('form.save')}
        </motion.button>

        {Object.keys(errors).length > 0 && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-error text-sm text-center mt-2 flex items-center justify-center gap-1"
          >
            <AlertCircle size={14} />
            {t('qc.requiredHint')}
          </motion.p>
        )}
      </section>
    </div>
  );
}
