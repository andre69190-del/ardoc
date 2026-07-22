/**
 * ARDOC – Munsell-Farbvorschlag aus einem Foto (nur Vorschlag, prüfpflichtig).
 *
 * Bestimmt die Durchschnittsfarbe eines Bildbereichs und schlägt den
 * nächstliegenden Munsell-Bodenfarben-Chip (aus MUNSELL_SOILS) vor.
 * Bewusst eine Näherung: Munsell ist kein linearer RGB-Raum, und Foto-Weißabgleich
 * verfälscht Farben. Daher immer als Vorschlag behandeln und am Original prüfen.
 */
import { MUNSELL_SOILS } from '../utils/constants';

// Näherungs-sRGB je Munsell-Code (Bodenfarben, Tageslicht). Wert dient nur dem
// Nächste-Nachbar-Vergleich, nicht der farbverbindlichen Wiedergabe.
const RGB = {
  '10YR 8/1': [222, 214, 199], '10YR 7/2': [201, 184, 160], '10YR 6/2': [171, 150, 124],
  '10YR 5/2': [136, 115, 91], '10YR 5/3': [140, 110, 76], '10YR 4/3': [110, 86, 56],
  '10YR 4/2': [101, 83, 63], '10YR 3/2': [76, 61, 46], '10YR 3/1': [70, 62, 53],
  '10YR 2/1': [46, 41, 34], '7.5YR 5/4': [140, 105, 75], '7.5YR 4/4': [116, 81, 55],
  '7.5YR 4/6': [126, 76, 40], '5YR 5/6': [161, 91, 55], '5YR 4/4': [121, 81, 61],
  '5YR 4/6': [141, 76, 45], '2.5YR 4/6': [140, 66, 46], '2.5YR 3/6': [110, 46, 36],
  '2.5Y 6/3': [171, 151, 111], '2.5Y 5/2': [131, 121, 101], 'GLEY1 4/N': [96, 101, 99],
};

function codeOf(label) { return label.split(' (')[0]; }

/** Nächstliegender Munsell-Chip zu einem [r,g,b]-Wert → Label aus MUNSELL_SOILS. */
export function nearestMunsell([r, g, b]) {
  let best = null, bestD = Infinity;
  for (const label of MUNSELL_SOILS) {
    const ref = RGB[codeOf(label)];
    if (!ref) continue;
    const d = (ref[0] - r) ** 2 + (ref[1] - g) ** 2 + (ref[2] - b) ** 2;
    if (d < bestD) { bestD = d; best = label; }
  }
  return best ? { label: best, distance: Math.round(Math.sqrt(bestD)) } : null;
}

/** Durchschnittsfarbe eines (optional zentralen) Bildbereichs einer DataURL/URL. */
export function averageColor(src, { centerFraction = 0.4 } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth, h = img.naturalHeight;
        const cw = Math.max(1, Math.round(w * centerFraction));
        const ch = Math.max(1, Math.round(h * centerFraction));
        const sx = Math.round((w - cw) / 2), sy = Math.round((h - ch) / 2);
        const c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 8) continue; // transparente Pixel ignorieren
          r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
        }
        if (!n) return reject(new Error('no pixels'));
        resolve([Math.round(r / n), Math.round(g / n), Math.round(b / n)]);
      } catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error('image load failed'));
    img.src = src;
  });
}

/** Komfort: aus einer DataURL direkt einen Munsell-Vorschlag ableiten. */
export async function suggestMunsellFromImage(src, opts) {
  const rgb = await averageColor(src, opts);
  const m = nearestMunsell(rgb);
  return m ? { ...m, rgb } : null;
}
