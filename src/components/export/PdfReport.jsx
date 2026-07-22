import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FileText, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import QRCode from 'qrcode';

/**
 * Generiert einen PDF-Fundbericht mit jsPDF (lazy geladen).
 *
 * @param {Array}  finds    – Array aller Funde
 * @param {string} siteName – Grabungsname für Deckblatt (optional)
 */
export default function PdfReport({ finds, siteName }) {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const { success, error: showError } = useToast();

  const generate = useCallback(async () => {
    if (!finds?.length) return;
    setGenerating(true);
    setProgress(0);

    try {
      // Lazy-load jsPDF (jsPDF 3/4: nur noch benannter Export)
      const { jsPDF } = await import('jspdf');

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentW = pageW - margin * 2;

      // ── Deckblatt ─────────────────────────────
      doc.setFillColor(61, 43, 31); // waldboden
      doc.rect(0, 0, pageW, pageH, 'F');

      doc.setTextColor(247, 244, 240); // kalkstein
      doc.setFontSize(32);
      doc.setFont('helvetica', 'bold');
      doc.text('ARDOC', pageW / 2, 80, { align: 'center' });

      doc.setFontSize(16);
      doc.setFont('helvetica', 'normal');
      doc.text('Fundbericht', pageW / 2, 95, { align: 'center' });

      doc.setFontSize(12);
      const grabung = siteName || finds[0]?.siteName || 'Unbenannte Grabung';
      doc.text(grabung, pageW / 2, 120, { align: 'center' });

      // Zeitraum
      const dates = finds.map((f) => f.findDate).filter(Boolean).sort();
      const zeitraum = dates.length > 1
        ? `${dates[0]} – ${dates[dates.length - 1]}`
        : dates[0] || '–';
      doc.text(`Zeitraum: ${zeitraum}`, pageW / 2, 132, { align: 'center' });
      doc.text(`Anzahl Funde: ${finds.length}`, pageW / 2, 142, { align: 'center' });

      doc.setFontSize(9);
      doc.setTextColor(200, 190, 180);
      doc.text(`Erstellt am ${new Date().toLocaleDateString('de-DE')}`, pageW / 2, 260, { align: 'center' });
      doc.text('Generiert mit ARDOC – Archäologische Dokumentation', pageW / 2, 267, { align: 'center' });

      // ── Fundseiten ────────────────────────────
      for (let i = 0; i < finds.length; i++) {
        const find = finds[i];
        setProgress(Math.round(((i + 1) / finds.length) * 100));

        doc.addPage();
        doc.setTextColor(61, 43, 31);

        // Header-Linie
        doc.setDrawColor(199, 91, 57); // terracotta
        doc.setLineWidth(0.5);
        doc.line(margin, 18, pageW - margin, 18);

        // Inventarnummer
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(find.inventoryNumber || `Fund #${find.id}`, margin, 14);

        // Fund-Typ Badge rechts
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(199, 91, 57);
        doc.text(find.findType || '', pageW - margin, 14, { align: 'right' });
        doc.setTextColor(61, 43, 31);

        let y = 28;

        // Foto (erstes Bild, falls vorhanden)
        if (find.photos?.[0]?.dataUrl) {
          try {
            const imgData = find.photos[0].dataUrl;
            // Maximal 80x60 mm
            const imgW = Math.min(80, contentW / 2);
            const imgH = 60;
            doc.addImage(imgData, 'JPEG', margin, y, imgW, imgH);
            y += imgH + 8;
          } catch {
            // Bild konnte nicht eingefügt werden – weiter ohne
          }
        }

        // Datenfelder
        const fields = [
          ['Grabung', find.siteName],
          ['Befund/Schicht', find.context],
          ['Fundtyp', find.findType],
          ['Material', find.material],
          ['Funddatum', find.findDate],
          ['Finder:in', find.finder],
          ['Erhaltung', find.condition],
          ['Status', find.status],
          ['Maße (L×B×H)', [find.lengthMm, find.widthMm, find.heightMm].filter(Boolean).join(' × ') + (find.lengthMm ? ' mm' : '')],
          ['Gewicht', find.weightG ? `${find.weightG} g` : ''],
          ['Koordinaten', find.latitude ? `${find.latitude}, ${find.longitude}` : ''],
          ['Farbe', find.color],
          ['Oberfläche', find.surface],
          ['Interpretation', find.interpretation],
          ['Bemerkungen', find.notes],
        ];

        doc.setFontSize(9);
        for (const [label, value] of fields) {
          if (!value) continue;

          // Prüfe ob neue Seite nötig
          if (y > pageH - 30) {
            doc.addPage();
            y = 20;
          }

          doc.setFont('helvetica', 'bold');
          doc.setTextColor(139, 134, 128); // stein
          doc.text(label, margin, y);

          doc.setFont('helvetica', 'normal');
          doc.setTextColor(61, 43, 31);

          // Langer Text: splitTextToSize
          const maxTextW = contentW - 45;
          const lines = doc.splitTextToSize(String(value), maxTextW);
          doc.text(lines, margin + 42, y);
          y += lines.length * 4.5 + 2;
        }

        // Echter QR-Code (Inventarnummer scanbar)
        if (find.inventoryNumber) {
          if (y > pageH - 40) {
            doc.addPage();
            y = 20;
          }
          y += 4;
          const qrSize = 20;
          try {
            const qrDataUrl = await QRCode.toDataURL(find.inventoryNumber, {
              width: 256,
              margin: 0,
              color: { dark: '#3D2B1F', light: '#FFFFFF' },
              errorCorrectionLevel: 'M',
            });
            doc.addImage(qrDataUrl, 'PNG', margin, y, qrSize, qrSize);
            doc.setFontSize(7);
            doc.setTextColor(139, 134, 128);
            doc.text(find.inventoryNumber, margin + qrSize + 3, y + qrSize / 2);
            y += qrSize + 4;
          } catch {
            doc.setFontSize(8);
            doc.setTextColor(139, 134, 128);
            doc.text(`ID: ${find.inventoryNumber}`, margin, y);
            y += 6;
          }
        }

        // Fußzeile
        doc.setFontSize(7);
        doc.setTextColor(180, 175, 168);
        doc.text(
          `ARDOC Fundbericht – Seite ${doc.internal.getNumberOfPages()}`,
          pageW / 2,
          pageH - 10,
          { align: 'center' }
        );
      }

      // Download
      const dateStr = new Date().toISOString().split('T')[0];
      doc.save(`ARDOC-Fundbericht-${dateStr}.pdf`);
      success('PDF-Bericht erstellt');
    } catch (err) {
      console.error('PDF generation error:', err);
      showError('Fehler bei der PDF-Erstellung');
    } finally {
      setGenerating(false);
      setProgress(0);
    }
  }, [finds, siteName, success, showError]);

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
            PDF wird erstellt… {progress}%
          </>
        ) : (
          <>
            <FileText size={16} />
            PDF-Bericht erstellen
          </>
        )}
      </motion.button>

      {/* Fortschrittsbalken */}
      {generating && (
        <div className="mt-3 h-2 bg-sand-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-terracotta rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
    </div>
  );
}
