import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Tag, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import QRCode from 'qrcode';

/**
 * Visitenkartengroße Labels: 85 × 55 mm, 8 pro A4-Seite (2 Spalten × 4 Reihen).
 * Jedes Label: QR-Code, Inventarnummer, Fundtyp, Grabung, Datum.
 *
 * @param {Array} finds – Array aller Funde (oder gefilterte Auswahl)
 */
export default function FundLabel({ finds }) {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const { success, error: showError } = useToast();

  const generate = useCallback(async () => {
    if (!finds?.length) return;
    setGenerating(true);
    setProgress(0);

    try {
      const { jsPDF } = await import('jspdf');

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth(); // 210
      const pageH = doc.internal.pageSize.getHeight(); // 297

      // Label-Maße (Visitenkarte)
      const labelW = 85;
      const labelH = 55;
      const cols = 2;
      const rows = 4;
      const perPage = cols * rows;

      // Ränder so berechnen, dass Labels zentriert sind
      const marginX = (pageW - cols * labelW) / 2;      // ~20mm
      const marginY = (pageH - rows * labelH) / 2;      // ~18.5mm
      const gapX = 0;
      const gapY = 0;

      let isFirstPage = true;

      for (let i = 0; i < finds.length; i++) {
        const find = finds[i];
        const posOnPage = i % perPage;

        // Neue Seite wenn nötig
        if (posOnPage === 0 && !isFirstPage) {
          doc.addPage();
        }
        isFirstPage = false;

        setProgress(Math.round(((i + 1) / finds.length) * 100));

        const col = posOnPage % cols;
        const row = Math.floor(posOnPage / cols);

        const x = marginX + col * (labelW + gapX);
        const y = marginY + row * (labelH + gapY);

        // ── Schneidelinien (gestrichelt, dünn) ──
        doc.setDrawColor(200, 195, 188);
        doc.setLineWidth(0.15);
        doc.setLineDashPattern([2, 2], 0);
        doc.rect(x, y, labelW, labelH);
        doc.setLineDashPattern([], 0);

        // ── Hintergrund-Akzent links ──
        doc.setFillColor(199, 91, 57); // terracotta
        doc.rect(x, y, 3, labelH, 'F');

        // ── Inventarnummer (groß) ──
        const innerX = x + 7;
        const innerY = y + 4;

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(61, 43, 31);
        doc.text(find.inventoryNumber || `#${find.id}`, innerX, innerY + 8);

        // Textbreite bis zum QR-Code (rechts), damit nichts überlappt.
        const textW = labelW - 37; // ~48 mm bei 85-mm-Label

        // ── Fundtyp ──
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(139, 134, 128);
        doc.text(doc.splitTextToSize(find.findType || '', textW).slice(0, 1), innerX, innerY + 14);

        // ── Befund / Kontext (Standard auf Fundzetteln) ──
        if (find.context || find.contextType) {
          doc.setFontSize(8);
          doc.setTextColor(61, 43, 31);
          doc.text(doc.splitTextToSize('Bef.: ' + (find.context || find.contextType), textW).slice(0, 1), innerX, innerY + 20);
        }

        // ── Grabung ──
        doc.setFontSize(8);
        doc.setTextColor(61, 43, 31);
        doc.text(doc.splitTextToSize(find.siteName || '', textW).slice(0, 1), innerX, innerY + 26);

        // ── Datum ──
        doc.setFontSize(8);
        doc.setTextColor(139, 134, 128);
        const dateStr = find.findDate
          ? new Date(find.findDate + 'T00:00:00').toLocaleDateString('de-DE')
          : '';
        doc.text(dateStr, innerX, innerY + 32);

        // ── Material ──
        if (find.material) {
          doc.setFontSize(7);
          doc.setTextColor(160, 153, 143);
          doc.text(doc.splitTextToSize(find.material, textW).slice(0, 1), innerX, innerY + 37);
        }

        // ── Finder / Ausgräber (Standard auf Fundzetteln) ──
        if (find.finder) {
          doc.setFontSize(7);
          doc.setTextColor(160, 153, 143);
          doc.text(doc.splitTextToSize('Finder: ' + find.finder, textW).slice(0, 1), innerX, innerY + 42);
        }

        // ── Echter QR-Code (rechte Seite) ──
        const qrSize = 22;
        const qrX = x + labelW - qrSize - 6;
        const qrY = y + (labelH - qrSize) / 2;

        const qrContent = find.inventoryNumber || `ARDOC-${find.id}`;
        try {
          const qrDataUrl = await QRCode.toDataURL(qrContent, {
            width: 256,
            margin: 0,
            color: { dark: '#3D2B1F', light: '#FFFFFF' },
            errorCorrectionLevel: 'M',
          });
          doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);
        } catch {
          // Fallback: Text falls QR fehlschlägt
          doc.setFontSize(6);
          doc.setTextColor(139, 134, 128);
          doc.text(qrContent, qrX, qrY + qrSize / 2);
        }

        // ── ARDOC-Branding (winzig unten) ──
        doc.setFontSize(5);
        doc.setTextColor(180, 175, 168);
        doc.text('ARDOC', innerX, y + labelH - 3);
      }

      const dateStr = new Date().toISOString().split('T')[0];
      doc.save(`ARDOC-Fundzettel-${dateStr}.pdf`);
      success(`${finds.length} Fundzettel erstellt`);
    } catch (err) {
      console.error('Label generation error:', err);
      showError('Fehler bei der Zettel-Erstellung');
    } finally {
      setGenerating(false);
      setProgress(0);
    }
  }, [finds, success, showError]);

  return (
    <div>
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={generate}
        disabled={generating || !finds?.length}
        className="btn-primary flex items-center gap-2 w-full justify-center disabled:opacity-50"
      >
        {generating ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Fundzettel erstellen… {progress}%
          </>
        ) : (
          <>
            <Tag size={16} />
            Fundzettel drucken
          </>
        )}
      </motion.button>

      {generating && (
        <div className="mt-3 h-2 bg-sand-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-bernstein rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
    </div>
  );
}
