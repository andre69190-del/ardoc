import { useRef, useEffect, useState, useCallback } from 'react';
import { Pencil, Eraser, Trash2, Check, X } from 'lucide-react';

/**
 * ARDOC – Skizzen-/Profil-Zeichenwerkzeug (R8).
 * Einfache Freihand-Zeichnung auf weißem Hintergrund (mit Raster), z.B. für
 * Profil- und Schnittzeichnungen. Speichert das Ergebnis als Bild (dataUrl)
 * und übergibt es an onSave – es wird wie ein Foto am Fund abgelegt.
 */
const COLORS = ['#3D2B1F', '#C75B39', '#5B7B8C', '#5B8C5A'];

export default function SketchPad({ onSave, onCancel, background = null }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const [color, setColor] = useState(background ? COLORS[1] : COLORS[0]);
  const [size, setSize] = useState(2.5);
  const [erase, setErase] = useState(false);

  const paintGrid = useCallback((ctx, w, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#EDE6DC';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, []);

  const resetCanvas = useCallback((ctx, w, h) => {
    if (background) {
      const img = new Image();
      img.onload = () => {
        const r = Math.min(w / img.width, h / img.height);
        const iw = img.width * r, ih = img.height * r;
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
      };
      img.src = background;
    } else {
      paintGrid(ctx, w, h);
    }
  }, [background, paintGrid]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ratio = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    resetCanvas(ctx, w, h);
  }, [resetCanvas]);

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  };
  const start = (e) => { e.preventDefault(); drawing.current = true; last.current = pos(e); };
  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const p = pos(e);
    ctx.strokeStyle = erase ? '#FFFFFF' : color;
    ctx.lineWidth = erase ? 16 : size;
    ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    last.current = p;
  };
  const end = () => { drawing.current = false; };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    resetCanvas(ctx, canvas.clientWidth, canvas.clientHeight);
  };
  const save = () => {
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
    onSave?.(dataUrl);
  };

  const btn = (active) => `p-2 rounded-lg ${active ? 'bg-terracotta/15 text-terracotta' : 'text-stein/60 hover:bg-sand-50'}`;

  return (
    <div className="card p-3">
      <div className="flex items-center gap-1.5 mb-2 flex-wrap">
        <button type="button" onClick={() => setErase(false)} className={btn(!erase)} title="Stift"><Pencil size={16} /></button>
        <button type="button" onClick={() => setErase(true)} className={btn(erase)} title="Radierer"><Eraser size={16} /></button>
        <div className="flex items-center gap-1 ml-1">
          {COLORS.map((c) => (
            <button type="button" key={c} onClick={() => { setColor(c); setErase(false); }}
              className={`w-5 h-5 rounded-full border-2 ${color === c && !erase ? 'border-waldboden' : 'border-transparent'}`}
              style={{ background: c }} />
          ))}
        </div>
        <input type="range" min="1" max="8" step="0.5" value={size} onChange={(e) => setSize(Number(e.target.value))} className="ml-1 w-20 accent-terracotta" />
        <button type="button" onClick={clear} className="p-2 rounded-lg text-stein/60 hover:bg-sand-50 ml-auto" title="Leeren"><Trash2 size={16} /></button>
        <button type="button" onClick={onCancel} className="p-2 rounded-lg text-stein/60 hover:bg-sand-50" title="Abbrechen"><X size={16} /></button>
        <button type="button" onClick={save} className="btn-primary py-1.5 px-3 text-sm flex items-center gap-1.5"><Check size={15} /> Übernehmen</button>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-64 rounded-lg border border-sand-200 touch-none cursor-crosshair bg-white"
        onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
        onTouchStart={start} onTouchMove={move} onTouchEnd={end}
      />
    </div>
  );
}
