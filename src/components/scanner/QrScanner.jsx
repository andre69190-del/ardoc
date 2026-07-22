import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, X, Camera, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';
import db from '../../db';
import { useI18n } from '../../i18n/i18n';

/**
 * QR-Scanner: liest den QR-Code eines Fundzettels (enthält die Inventarnummer)
 * über die Kamera und öffnet den passenden Fund.
 */
export default function QrScanner() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const [status, setStatus] = useState('starting'); // starting | scanning | error | found
  const [message, setMessage] = useState('');

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
  }, []);

  const resolveCode = useCallback(async (code) => {
    const text = (code || '').trim();
    if (!text) return false;
    // 1) direkte Inventarnummer
    let find = await db.finds.where('inventoryNumber').equals(text).first();
    // 2) Fallback ARDOC-<id>
    if (!find) {
      const m = text.match(/^ARDOC-(\d+)$/i);
      if (m) find = await db.finds.get(Number(m[1]));
    }
    if (find) {
      setStatus('found');
      setMessage(`Fund ${find.inventoryNumber || find.id} gefunden`);
      stop();
      setTimeout(() => navigate(`/funde/${find.id}`), 600);
      return true;
    }
    return false;
  }, [navigate, stop]);

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      const w = video.videoWidth, h = video.videoHeight;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, w, h);
      try {
        const img = ctx.getImageData(0, 0, w, h);
        const result = jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
        if (result && result.data) {
          resolveCode(result.data).then((ok) => {
            if (!ok) { setMessage(`Kein Fund zu „${result.data}" gefunden.`); rafRef.current = requestAnimationFrame(tick); }
          });
          return;
        }
      } catch { /* ignore frame */ }
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [resolveCode]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStatus('scanning');
        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        console.error(err);
        setStatus('error');
        setMessage('Kamera nicht verfügbar oder Zugriff verweigert.');
      }
    })();
    return () => { cancelled = true; stop(); };
  }, [tick, stop]);

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <QrCode size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">{t('page.scan.t')}</h1>
          <p className="text-sm text-stein">{t('page.scan.s')}</p>
        </div>
      </div>

      <div className="card overflow-hidden mt-4">
        <div className="relative bg-waldboden aspect-square flex items-center justify-center">
          <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
          <canvas ref={canvasRef} className="hidden" />
          {status === 'scanning' && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-terracotta-300/80 rounded-2xl" />
            </div>
          )}
          {status === 'starting' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-kalkstein/70 gap-2">
              <Camera size={28} /><span className="text-sm">Kamera wird gestartet…</span>
            </div>
          )}
          {status === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-kalkstein/80 gap-2 p-6 text-center">
              <AlertCircle size={28} className="text-terracotta-300" /><span className="text-sm">{message}</span>
            </div>
          )}
        </div>
        <div className="p-4 text-center">
          <p className="text-sm text-stein/70 min-h-[20px]">
            {status === 'found' ? message : status === 'scanning' ? (message || 'Halte den QR-Code in den Rahmen.') : ''}
          </p>
        </div>
      </div>

      <button
        onClick={() => navigate(-1)}
        className="mt-4 flex items-center gap-2 text-sm text-stein/70 hover:text-waldboden mx-auto"
      >
        <X size={15} /> Abbrechen
      </button>
    </div>
  );
}
