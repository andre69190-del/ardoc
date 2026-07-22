import { useState, useRef, useCallback, useEffect } from 'react';
import { Satellite, Loader2, X } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * GnssReader – Live-Koordinaten von einem GNSS-Empfänger oder einer Totalstation
 * über die Web-Serial-API (NMEA-Stream). Liest $..GGA/$..RMC-Sätze, rechnet sie
 * in Dezimalgrad um und übergibt sie ans Koordinatenfeld.
 *
 * Voraussetzungen: Chrome/Edge am Desktop oder Android-Chrome, ein per USB/Seriell
 * angeschlossenes Gerät, das NMEA ausgibt. Ohne Web-Serial wird ein Hinweis gezeigt.
 *
 * Props: onCoords(lat, lng)
 */
const hasSerial = typeof navigator !== 'undefined' && 'serial' in navigator;

// NMEA ddmm.mmmm -> Dezimalgrad
function nmeaToDeg(val, hemi, degLen) {
  if (!val) return null;
  const f = parseFloat(val);
  if (isNaN(f)) return null;
  const deg = Math.floor(f / 100);
  const min = f - deg * 100;
  let dd = deg + min / 60;
  if (hemi === 'S' || hemi === 'W') dd = -dd;
  return dd;
}

function parseLine(line) {
  // GGA: $..GGA,time,lat,N,lon,E,fix,...  RMC: $..RMC,time,A,lat,N,lon,E,...
  const p = line.split(',');
  const type = p[0]?.slice(3);
  if (type === 'GGA' && p[6] && p[6] !== '0') {
    const lat = nmeaToDeg(p[2], p[3]);
    const lng = nmeaToDeg(p[4], p[5]);
    if (lat != null && lng != null) return { lat, lng, quality: p[6] };
  }
  if (type === 'RMC' && p[2] === 'A') {
    const lat = nmeaToDeg(p[3], p[4]);
    const lng = nmeaToDeg(p[5], p[6]);
    if (lat != null && lng != null) return { lat, lng, quality: 'A' };
  }
  return null;
}

export default function GnssReader({ onCoords }) {
  const { t } = useI18n();
  const [state, setState] = useState('idle'); // idle | connecting | live | error
  const [last, setLast] = useState(null);
  const portRef = useRef(null);
  const readerRef = useRef(null);
  const keepRef = useRef(false);

  const stop = useCallback(async () => {
    keepRef.current = false;
    try { await readerRef.current?.cancel(); } catch { /* ignore */ }
    try { await portRef.current?.close(); } catch { /* ignore */ }
    readerRef.current = null; portRef.current = null;
    setState('idle');
  }, []);

  useEffect(() => () => { stop(); }, [stop]);

  const start = useCallback(async () => {
    if (!hasSerial) return;
    setState('connecting');
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      portRef.current = port;
      keepRef.current = true;
      setState('live');
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable).catch(() => {});
      const reader = decoder.readable.getReader();
      readerRef.current = reader;
      let buf = '';
      while (keepRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (line.startsWith('$')) {
            const r = parseLine(line);
            if (r) {
              setLast(r);
              onCoords?.(r.lat.toFixed(6), r.lng.toFixed(6));
            }
          }
        }
      }
    } catch (e) {
      // Abbruch durch Nutzer ist kein Fehler
      if (e && e.name === 'NotFoundError') { setState('idle'); return; }
      setState('error');
    }
  }, [onCoords]);

  if (!hasSerial) {
    return (
      <p className="text-[11px] text-stein/45 mt-1">{t('gnss.unavailable')}</p>
    );
  }

  return (
    <div className="mt-1">
      {state === 'live' ? (
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-success-700">
            <Satellite size={13} /> {t('gnss.live')}{last ? ` (${last.lat.toFixed(5)}, ${last.lng.toFixed(5)})` : ''}
          </span>
          <button type="button" onClick={stop} className="inline-flex items-center gap-1 text-error/70 hover:text-error">
            <X size={12} /> {t('gnss.stop')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          disabled={state === 'connecting'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700 disabled:opacity-60"
          title={t('gnss.hint')}
        >
          {state === 'connecting' ? <Loader2 size={13} className="animate-spin" /> : <Satellite size={13} />}
          {state === 'connecting' ? t('gnss.connecting') : t('gnss.connect')}
        </button>
      )}
      {state === 'error' && <p className="text-[11px] text-error/70 mt-1">{t('gnss.error')}</p>}
    </div>
  );
}
