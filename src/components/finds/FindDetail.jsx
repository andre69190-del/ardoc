import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { deleteFind } from '../../lib/syncService';
import {
  ArrowLeft, ChevronLeft, ChevronRight, Pencil, Trash2,
  MapPin, Calendar, User, Ruler, Weight, Palette, Layers,
  MessageSquare, Sparkles, X, AlertTriangle, Network, ZoomIn, Lightbulb,
} from 'lucide-react';
import db from '../../db';
import { useMode } from '../../context/ModeContext';
import { useToast } from '../../context/ToastContext';
import { STATUSES } from '../../utils/constants';
import { useI18n } from '../../i18n/i18n';
import FundTypeIcon from '../shared/FundTypeIcon';
import StatusBadge from '../shared/StatusBadge';
import FindForm from './FindForm';
import MiniMap from './MiniMap';
import FindHistory from './FindHistory';
import Model3D from './Model3D';
import DeepZoomViewer from './DeepZoomViewer';
import RtiViewer from './RtiViewer';
import SuggestionsReview from './SuggestionsReview';
import FindAiSuggestions from './FindAiSuggestions';
import FundLabel from '../export/FundLabel';
import PdfReport from '../export/PdfReport';

/**
 * Status-Timeline Fortschrittsbalken.
 */
function StatusTimeline({ currentStatus }) {
  const { tv } = useI18n();
  const currentIdx = STATUSES.indexOf(currentStatus);
  return (
    <div className="flex items-center gap-1 w-full">
      {STATUSES.map((s, i) => {
        const done = i <= currentIdx;
        const isCurrent = i === currentIdx;
        return (
          <div key={s} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full flex items-center">
              <div
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  done ? 'bg-terracotta' : 'bg-sand'
                }`}
              />
            </div>
            <span className={`text-[9px] font-medium ${
              isCurrent ? 'text-terracotta' : done ? 'text-waldboden/60' : 'text-stein/30'
            }`}>
              {tv(s)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Photo Carousel mit Swipe auf Mobile, Pfeile auf Desktop.
 */
function PhotoCarousel({ photos }) {
  const { t } = useI18n();
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [rti, setRti] = useState(false);

  if (!photos || photos.length === 0) return null;

  const prev = () => setCurrent((c) => (c - 1 + photos.length) % photos.length);
  const next = () => setCurrent((c) => (c + 1) % photos.length);

  return (
    <div className="relative">
      <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-sand-light">
        <AnimatePresence mode="wait">
          <motion.img
            key={current}
            src={photos[current].dataUrl}
            alt={photos[current].label}
            className="w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        </AnimatePresence>
      </div>

      {/* Label overlay */}
      <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full">
        {photos[current].label} ({current + 1}/{photos.length})
      </div>

      {/* Tiefenzoom (IIIF-Stil) */}
      <button
        onClick={() => setZoom(true)}
        title={t('zoom.open')}
        aria-label={t('zoom.open')}
        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/60 transition-colors"
      >
        <ZoomIn size={18} />
      </button>
      {zoom && (
        <DeepZoomViewer url={photos[current].dataUrl} label={photos[current].label} onClose={() => setZoom(false)} />
      )}

      {/* RTI-Lite: Mehrlicht-Ansicht (ab 2 Fotos) */}
      {photos.length >= 2 && (
        <button
          onClick={() => setRti(true)}
          title={t('rti.open')}
          aria-label={t('rti.open')}
          className="absolute top-3 right-14 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/60 transition-colors"
        >
          <Lightbulb size={18} />
        </button>
      )}
      {rti && <RtiViewer photos={photos} onClose={() => setRti(false)} />}

      {/* Navigation arrows */}
      {photos.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/50 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/50 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots */}
      {photos.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-2">
          {photos.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === current ? 'w-4 bg-terracotta' : 'w-1.5 bg-stein/25'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Info-Zeile für die Detailansicht.
 */
function InfoRow({ icon: Icon, label, value, className = '' }) {
  if (!value && value !== 0) return null;
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <Icon size={16} className="text-stein/40 mt-0.5 shrink-0" strokeWidth={1.5} />
      <div className="min-w-0">
        <p className="text-[10px] text-stein/50 uppercase tracking-wider">{label}</p>
        <p className="text-sm text-waldboden">{value}</p>
      </div>
    </div>
  );
}

/**
 * Lösch-Dialog.
 */
function DeleteDialog({ open, onConfirm, onCancel, invNumber }) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-elevated"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
            <AlertTriangle size={20} className="text-error" />
          </div>
          <h3 className="font-serif text-lg text-waldboden">{t('det.deleteTitle')}</h3>
        </div>
        <p className="text-sm text-stein mb-6">
          {t('det.deleteQ1')} <strong>{invNumber}</strong>{t('det.deleteQ2')}
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="btn-secondary px-4 py-2 text-sm">{t('btn.cancel')}</button>
          <button onClick={onConfirm} className="bg-error text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-error/90 transition-colors">
            {t('det.deleteConfirm')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * FindDetail – Vollständige Detailansicht eines Fundes.
 */
export default function FindDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLab } = useMode();
  const toast = useToast();
  const { t, tv } = useI18n();

  const [editing, setEditing] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const findId = parseInt(id, 10);
  const find = useLiveQuery(() => db.finds.get(findId), [findId]);
  const allIds = useLiveQuery(() => db.finds.orderBy('inventoryNumber').primaryKeys(), []);
  const contexts = useLiveQuery(() => db.contexts.toArray(), [], []);
  const allFinds = useLiveQuery(() => db.finds.toArray(), [], []);
  const linkedCtx = find && find.contextId ? (contexts || []).find((c) => c.id === find.contextId) : null;

  // Prev/Next navigation
  const currentIdx = allIds?.indexOf(findId) ?? -1;
  const prevId = currentIdx > 0 ? allIds[currentIdx - 1] : null;
  const nextId = currentIdx >= 0 && currentIdx < (allIds?.length || 0) - 1 ? allIds[currentIdx + 1] : null;

  const handleDelete = useCallback(async () => {
    try {
      const findToDelete = await db.finds.get(findId);
      await db.finds.delete(findId);
      deleteFind(findId, findToDelete?._supabaseId);
      toast.success(t('toast.findDeleted'));
      navigate('/funde');
    } catch {
      toast.error(t('toast.deleteErr'));
    }
  }, [findId, navigate, toast]);

  if (find === undefined) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-6 h-6 border-2 border-terracotta/30 border-t-terracotta rounded-full animate-spin" />
      </div>
    );
  }

  if (find === null) {
    return (
      <div className="p-6 text-center">
        <p className="text-stein">{t('det.notFound')}</p>
        <button onClick={() => navigate('/funde')} className="btn-secondary mt-4">{t('det.backToList')}</button>
      </div>
    );
  }

  // Edit mode
  if (editing) {
    return (
      <div>
        <div className="px-6 pt-4">
          <button onClick={() => setEditing(false)} className="flex items-center gap-1 text-sm text-stein hover:text-waldboden transition-colors mb-2">
            <ArrowLeft size={16} /> {t('det.back')}
          </button>
          <h1 className="font-serif text-2xl text-waldboden">{t('det.editTitle')}</h1>
          <p className="text-sm text-stein">{find.inventoryNumber}</p>
        </div>
        <FindForm existingFind={find} onSaved={() => setEditing(false)} />
      </div>
    );
  }

  // Build dimensions string
  const dims = [
    find.lengthMm != null && `${find.lengthMm} mm L`,
    find.widthMm != null && `${find.widthMm} mm B`,
    find.heightMm != null && `${find.heightMm} mm H`,
  ].filter(Boolean).join(' × ');

  // QR-Code: reine Inventarnummer (identisch zu Fundzettel & PDF), damit der
  // eingebaute Scanner den Fund direkt öffnen kann. Fallback ARDOC-<id>.
  const qrData = find.inventoryNumber || `ARDOC-${find.id}`;

  // Anpassungen / Passscherben: eigene Verweise + Rück-Verweise anderer Funde.
  const joinsOut = Array.isArray(find.joins) ? find.joins : [];
  const joinsIn = (allFinds || [])
    .filter((f) => Array.isArray(f.joins) && f.inventoryNumber !== find.inventoryNumber && f.joins.includes(find.inventoryNumber))
    .map((f) => f.inventoryNumber);
  const relatedInv = [...new Set([...joinsOut, ...joinsIn])].filter(Boolean);
  const invToId = {};
  (allFinds || []).forEach((f) => { if (f.inventoryNumber) invToId[f.inventoryNumber] = f.id; });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={isLab ? 'p-6 max-w-4xl mx-auto' : 'px-4 py-3'}
    >
      {/* ── Header ──────────────────────────────── */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate('/funde')}
          className="flex items-center gap-1 text-sm text-stein hover:text-waldboden transition-colors"
        >
          <ArrowLeft size={16} /> {t('det.overview')}
        </button>

        {/* Lab: Prev/Next */}
        {isLab && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => prevId && navigate(`/funde/${prevId}`)}
              disabled={!prevId}
              className="p-1.5 rounded-lg hover:bg-sand-light disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-xs text-stein/40">
              {currentIdx + 1}/{allIds?.length}
            </span>
            <button
              onClick={() => nextId && navigate(`/funde/${nextId}`)}
              disabled={!nextId}
              className="p-1.5 rounded-lg hover:bg-sand-light disabled:opacity-30 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <div className={isLab ? 'grid grid-cols-1 lg:grid-cols-5 gap-6' : 'space-y-4'}>
        {/* ── Left Column: Photos + QR ─────────── */}
        <div className={isLab ? 'lg:col-span-2 space-y-4' : 'space-y-4'}>
          <PhotoCarousel photos={find.photos} />

          {/* QR Code */}
          <div className="card p-4 flex items-center gap-4">
            <QRCodeSVG value={qrData} size={72} bgColor="transparent" fgColor="#3D2B1F" />
            <div>
              <p className="text-xs text-stein/50 mb-0.5">{t('det.qr')}</p>
              <p className="text-sm font-mono text-waldboden">{find.inventoryNumber}</p>
            </div>
          </div>

          {/* Mini Map */}
          {find.latitude != null && find.longitude != null && (
            <div className="card overflow-hidden">
              <MiniMap latitude={find.latitude} longitude={find.longitude} className="h-[200px]" />
              <div className="px-3 py-2 text-xs text-stein/50 flex items-center gap-1">
                <MapPin size={12} />
                {find.latitude}, {find.longitude}
              </div>
            </div>
          )}
        </div>

        {/* ── Right Column: Details ────────────── */}
        <div className={isLab ? 'lg:col-span-3 space-y-4' : 'space-y-4'}>
          {/* Title card */}
          <div className="card p-4">
            <div className="flex items-start gap-3">
              <FundTypeIcon type={find.findType} size={24} withBg />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono text-stein/50">{find.inventoryNumber}</p>
                <h1 className="font-serif text-xl text-waldboden mt-0.5">
                  {[find.findType, find.material].filter(Boolean).map(tv).join(' – ')}
                </h1>
                <p className="text-sm text-stein mt-1">{find.siteName}</p>
              </div>
              <StatusBadge status={find.status} size="md" />
            </div>
          </div>

          {/* Status Timeline */}
          <div className="card p-4">
            <StatusTimeline currentStatus={find.status} />
          </div>

          {/* Identification */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('form.sec.id')}</h3>
            <InfoRow icon={Layers} label={t('form.context')} value={find.context} />
            {linkedCtx && (
              <button
                onClick={() => navigate('/stratigraphie')}
                className="flex items-start gap-3 w-full text-left group"
              >
                <Network size={16} className="text-terracotta/70 mt-0.5 shrink-0" strokeWidth={1.5} />
                <div className="min-w-0">
                  <p className="text-[10px] text-stein/50 uppercase tracking-wider">{t('det.inContext')}</p>
                  <p className="text-sm text-terracotta group-hover:text-terracotta-700 font-medium flex items-center gap-1">
                    {linkedCtx.number || tv(linkedCtx.type)} <ChevronRight size={13} />
                  </p>
                </div>
              </button>
            )}
            <InfoRow icon={Calendar} label={t('form.findDate')} value={find.findDate} />
            <InfoRow icon={User} label={t('form.finder')} value={find.finder} />
            {(find.latitude || find.longitude) && (
              <InfoRow icon={MapPin} label={t('form.coords')} value={`${find.latitude}, ${find.longitude}`} />
            )}
          </div>

          {/* Description */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('form.sec.desc')}</h3>
            <InfoRow icon={Palette} label={t('form.color')} value={tv(find.color)} />
            <InfoRow icon={Layers} label={t('form.surface')} value={tv(find.surface)} />
            <InfoRow icon={Layers} label={t('det.condition')} value={tv(find.condition)} />
            {dims && <InfoRow icon={Ruler} label={t('det.measures')} value={dims} />}
            {find.weightG != null && (
              <InfoRow icon={Weight} label={t('det.weight')} value={`${find.weightG} g`} />
            )}
          </div>

          {/* Interpretation */}
          {(find.interpretation || find.notes) && (
            <div className="card p-4 space-y-3">
              <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider">{t('det.interp')}</h3>
              {find.interpretation && (
                <InfoRow icon={Sparkles} label={t('det.dating')} value={find.interpretation} />
              )}
              {find.notes && (
                <InfoRow icon={MessageSquare} label={t('form.notes')} value={find.notes} />
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <button onClick={() => setEditing(true)} className="btn-primary flex-1 py-2.5">
              <Pencil size={16} /> {t('det.edit')}
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className="px-4 py-2.5 rounded-xl border-2 border-error/20 text-error hover:bg-error/5 transition-colors font-semibold text-sm"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* Drucken (dieser eine Fund): QR-Etikett + Fund-PDF */}
          <div className="card p-4">
            <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-2">{t('det.print')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FundLabel finds={[find]} />
              <PdfReport finds={[find]} siteName={find.siteName} />
            </div>
            <p className="mt-2 text-[11px] text-stein/45">{t('det.printHint')}</p>
          </div>

          {relatedInv.length > 0 && (
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-stein/50 uppercase tracking-wider mb-2">{t('det.joins')}</h3>
              <div className="flex flex-wrap gap-2">
                {relatedInv.map((inv) => invToId[inv] ? (
                  <button
                    key={inv}
                    onClick={() => navigate(`/funde/${invToId[inv]}`)}
                    className="px-2.5 py-1 rounded-lg bg-terracotta/10 text-terracotta text-xs font-mono hover:bg-terracotta/20 transition-colors"
                  >
                    {inv}
                  </button>
                ) : (
                  <span key={inv} className="px-2.5 py-1 rounded-lg bg-sand-light text-stein/60 text-xs font-mono">{inv}</span>
                ))}
              </div>
            </div>
          )}

          {find.modelUrl && <Model3D url={find.modelUrl} />}
          <FindAiSuggestions find={find} />
          <FindHistory supabaseId={find._supabaseId} />
          {find.isPublic && <SuggestionsReview supabaseId={find._supabaseId} />}
        </div>
      </div>

      {/* Delete confirmation */}
      <AnimatePresence>
        {showDelete && (
          <DeleteDialog
            open={showDelete}
            onConfirm={handleDelete}
            onCancel={() => setShowDelete(false)}
            invNumber={find.inventoryNumber}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
