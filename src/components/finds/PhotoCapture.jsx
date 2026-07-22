import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Upload, X, ChevronRight, SkipForward, ImagePlus, Pencil, Compass } from 'lucide-react';
import SketchPad from './SketchPad';
import { motion, AnimatePresence } from 'framer-motion';
import exifr from 'exifr';
import { compressImage } from '../../utils/imageCompression';
import { PHOTO_LABELS } from '../../utils/constants';
import CustomSelect from '../shared/CustomSelect';
import { useI18n } from '../../i18n/i18n';

const GUIDED_STEPS = [
  { label: 'Vorderseite' },
  { label: 'Rückseite' },
  { label: 'Seitenansicht' },
  { label: 'Detail' },
];

/**
 * PhotoCapture – Kamera oder File-Upload mit optionalem geführten Modus.
 *
 * @param {Array}    photos       – Aktuelles Foto-Array [{ label, dataUrl }]
 * @param {Function} onPhotosChange – Callback bei Änderung
 * @param {boolean}  guided       – Geführter Multi-Angle Modus
 * @param {boolean}  compact      – Kompakte Variante
 */
export default function PhotoCapture({
  photos = [],
  onPhotosChange,
  onGpsDetected,
  guided = false,
  compact = false,
}) {
  const { t, tv } = useI18n();
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraSupported, setCameraSupported] = useState(false);
  const [annotatingIndex, setAnnotatingIndex] = useState(null);
  const [guidedStep, setGuidedStep] = useState(0);
  const [isGuiding, setIsGuiding] = useState(guided);
  const [showGuide, setShowGuide] = useState(true);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check camera support
  useEffect(() => {
    setCameraSupported(
      typeof navigator !== 'undefined' &&
      !!navigator.mediaDevices?.getUserMedia
    );
  }, []);

  // Cleanup stream on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (!cameraSupported) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      // Set active first so the <video> element renders, then attach stream via effect
      setCameraActive(true);
    } catch {
      // Fallback to file input
      setCameraActive(false);
      fileInputRef.current?.click();
    }
  }, [cameraSupported]);

  // Attach stream to video element once it's rendered
  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85)
    );
    if (!blob) return;

    const dataUrl = await compressImage(blob);
    const label = isGuiding && guidedStep < GUIDED_STEPS.length
      ? GUIDED_STEPS[guidedStep].label
      : `Foto ${photos.length + 1}`;

    const newPhotos = [...photos, { label, dataUrl }];
    onPhotosChange(newPhotos);

    // Advance guided step
    if (isGuiding) {
      if (guidedStep < GUIDED_STEPS.length - 1) {
        setGuidedStep((s) => s + 1);
      } else {
        setIsGuiding(false);
        stopCamera();
      }
    }
  }, [photos, onPhotosChange, isGuiding, guidedStep, stopCamera]);

  const skipGuidedStep = useCallback(() => {
    if (guidedStep < GUIDED_STEPS.length - 1) {
      setGuidedStep((s) => s + 1);
    } else {
      setIsGuiding(false);
      stopCamera();
    }
  }, [guidedStep, stopCamera]);

  const handleFileSelect = useCallback(async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newPhotos = [...photos];
    let gps = null;
    for (const file of files) {
      try {
        // GPS aus EXIF lesen (nur Foto-Dateien mit Geodaten, vor der Kompression)
        if (!gps && onGpsDetected) {
          try {
            const g = await exifr.gps(file);
            if (g && typeof g.latitude === 'number' && typeof g.longitude === 'number') {
              gps = { lat: Math.round(g.latitude * 1e6) / 1e6, lng: Math.round(g.longitude * 1e6) / 1e6 };
            }
          } catch { /* keine EXIF-GPS-Daten */ }
        }
        const dataUrl = await compressImage(file);
        newPhotos.push({
          label: `Foto ${newPhotos.length + 1}`,
          dataUrl,
        });
      } catch (err) {
        console.error('[ARDOC] Photo compress error:', err);
      }
    }
    onPhotosChange(newPhotos);
    if (gps && onGpsDetected) onGpsDetected(gps.lat, gps.lng);
    e.target.value = '';
  }, [photos, onPhotosChange, onGpsDetected]);

  const removePhoto = useCallback((index) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  }, [photos, onPhotosChange]);

  const updateLabel = useCallback((index, newLabel) => {
    const newPhotos = photos.map((p, i) =>
      i === index ? { ...p, label: newLabel } : p
    );
    onPhotosChange(newPhotos);
  }, [photos, onPhotosChange]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    // Simulate file input
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    if (fileInputRef.current) {
      fileInputRef.current.files = dt.files;
      fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, []);

  return (
    <div className="space-y-3">
      {/* Foto-Standards-Hinweis */}
      <div className="flex items-start gap-2 text-[11px] text-stein/55 bg-bernstein/[0.07] border border-bernstein/20 rounded-lg px-3 py-2">
        <span className="text-bernstein mt-0.5">📏</span>
        <span>{t('pc.tipA')}<strong>{t('pc.scale')}</strong>{t('pc.tipB')}<strong>{t('pc.north')}</strong>{t('pc.tipC')}</span>
      </div>
      {/* Foto annotieren */}
      {annotatingIndex !== null && photos[annotatingIndex] && (
        <SketchPad
          background={photos[annotatingIndex].dataUrl}
          onCancel={() => setAnnotatingIndex(null)}
          onSave={(dataUrl) => {
            const updated = photos.map((p, i) => (i === annotatingIndex ? { ...p, dataUrl } : p));
            onPhotosChange(updated);
            setAnnotatingIndex(null);
          }}
        />
      )}
      {/* Hidden elements */}
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        capture={cameraSupported ? undefined : 'environment'}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Camera Viewfinder */}
      <AnimatePresence>
        {cameraActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="relative rounded-2xl overflow-hidden bg-black"
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full aspect-[4/3] object-cover"
            />

            {/* Maßstab-/Nordpfeil-/Raster-Hilfe (rein visuell, kein metrischer Maßstab) */}
            {showGuide && (
              <div className="absolute inset-0 pointer-events-none">
                <svg viewBox="0 0 120 90" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                  {/* Drittel-Raster */}
                  <g stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.3">
                    <line x1="40" y1="0" x2="40" y2="90" /><line x1="80" y1="0" x2="80" y2="90" />
                    <line x1="0" y1="30" x2="120" y2="30" /><line x1="0" y1="60" x2="120" y2="60" />
                  </g>
                </svg>
                {/* Nordpfeil oben rechts */}
                <div className="absolute top-2 right-2 flex flex-col items-center text-white/85">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2 L16 13 L12 10 L8 13 Z" fill="#ffffff" fillOpacity="0.9" />
                  </svg>
                  <span className="text-[10px] font-bold leading-none mt-0.5">N</span>
                </div>
                {/* Hinweis unten links */}
                <div className="absolute bottom-2 left-2 bg-black/55 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded-md">
                  📏 {t('pc.guideHint')}
                </div>
              </div>
            )}

            {/* Guided overlay */}
            {isGuiding && guidedStep < GUIDED_STEPS.length && (
              <div className="absolute top-3 left-0 right-0 flex justify-center">
                <div className="bg-black/60 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full">
                  📷 {t('pc.photo')} {guidedStep + 1}/{GUIDED_STEPS.length}: {tv(GUIDED_STEPS[guidedStep].label)}
                </div>
              </div>
            )}

            {/* Camera controls */}
            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4">
              {isGuiding && (
                <button
                  type="button"
                  onClick={skipGuidedStep}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
                  title={t('pc.skip')}
                >
                  <SkipForward size={18} />
                </button>
              )}

              <motion.button
                type="button"
                onClick={capturePhoto}
                whileTap={{ scale: 0.9 }}
                className="w-16 h-16 rounded-full bg-white border-4 border-white/50 flex items-center justify-center shadow-elevated"
              >
                <div className="w-12 h-12 rounded-full bg-terracotta" />
              </motion.button>

              <button
                type="button"
                onClick={() => setShowGuide((g) => !g)}
                className={`w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center text-white ${showGuide ? 'bg-terracotta/70' : 'bg-white/20'}`}
                title={t('pc.toggleGuide')}
              >
                <Compass size={18} />
              </button>

              <button
                type="button"
                onClick={stopCamera}
                className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
                title={t('pc.closeCam')}
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons (when camera is NOT active) */}
      {!cameraActive && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`border-2 border-dashed border-sand rounded-2xl transition-colors hover:border-bernstein/50 ${
            compact ? 'p-4' : 'p-6'
          }`}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex gap-2">
              {cameraSupported && (
                <button
                  type="button"
                  onClick={startCamera}
                  className="btn-primary py-2.5 px-4 text-sm"
                >
                  <Camera size={18} />
                  {t('pc.camera')}
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary py-2.5 px-4 text-sm"
              >
                <Upload size={18} />
                {t('pc.upload')}
              </button>
            </div>

            {!compact && (
              <p className="text-xs text-stein/50">
                {t('pc.dragHint')}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Photo Grid */}
      {photos.length > 0 && (
        <div className={`grid gap-2 ${compact ? 'grid-cols-4' : 'grid-cols-3 md:grid-cols-4'}`}>
          {photos.map((photo, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group"
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-sand-light">
                <img
                  src={photo.dataUrl}
                  alt={photo.label}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Delete button */}
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-error text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                title={t('pc.removePhoto')}
              >
                <X size={12} />
              </button>

              {/* Annotate button */}
              <button
                type="button"
                onClick={() => setAnnotatingIndex(index)}
                className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-terracotta text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                title={t('pc.annotate')}
              >
                <Pencil size={11} />
              </button>

              {/* Editable label */}
              {!compact ? (
                <div className="mt-1">
                  <CustomSelect
                    value={photo.label}
                    onChange={(v) => updateLabel(index, v)}
                    options={
                      (PHOTO_LABELS.includes(photo.label)
                        ? PHOTO_LABELS
                        : [...PHOTO_LABELS, photo.label]
                      ).map((v) => ({ value: v, label: tv(v) }))
                    }
                  />
                </div>
              ) : (
                <p className="text-[9px] text-stein/60 text-center mt-0.5 truncate">
                  {tv(photo.label)}
                </p>
              )}
            </motion.div>
          ))}

          {/* Add more button */}
          {!cameraActive && (
            <button
              type="button"
              onClick={() => cameraSupported ? startCamera() : fileInputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-sand hover:border-bernstein/50 flex flex-col items-center justify-center gap-1 transition-colors"
            >
              <ImagePlus size={20} className="text-stein/40" />
              <span className="text-[9px] text-stein/40">{t('pc.more')}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
