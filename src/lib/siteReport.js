import db from '../db';

/**
 * ARDOC – Grabungsbericht-Generator (V7).
 * Erzeugt einen mehrseitigen PDF-Bericht: Deckblatt, Zusammenfassung/Kennzahlen,
 * Verteilungen, Befundliste und Fundliste.
 */
const TERRA = [184, 80, 47];
const DARK = [61, 43, 31];
const GREY = [107, 102, 95];

function tally(list, key) {
  const m = {};
  for (const f of list) { const v = f[key]; if (v) m[v] = (m[v] || 0) + 1; }
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

export async function generateSiteReport() {
  const finds = await db.finds.toArray();
  const diary = await db.diaryEntries.toArray();
  const contexts = (await db.contexts?.toArray?.()) || [];

  const { jsPDF } = await import('jspdf'); // lazy: hält jspdf aus dem Haupt-Bundle
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 18;
  let y = 0;

  const sites = [...new Set(finds.map((f) => f.siteName).filter(Boolean))];
  const dates = finds.map((f) => f.findDate).filter(Boolean).sort();

  // ── Deckblatt ──
  doc.setFillColor(...DARK); doc.rect(0, 0, W, 297, 'F');
  doc.setFillColor(...TERRA); doc.rect(0, 95, W, 3, 'F');
  doc.setTextColor(...TERRA); doc.setFont('helvetica', 'bold'); doc.setFontSize(26);
  doc.text('ARDOC', M, 60);
  doc.setTextColor(255, 255, 255); doc.setFontSize(30);
  doc.text('Grabungsbericht', M, 80);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(231, 232, 209);
  doc.text(sites.length ? sites.join(', ') : 'Alle Grabungen', M, 115);
  doc.setFontSize(10); doc.setTextColor(170, 160, 150);
  doc.text(`Erstellt: ${new Date().toLocaleDateString('de-DE')}`, M, 270);
  doc.text('Team Maßbots · ardoc-rho.vercel.app', M, 277);

  const header = (title) => {
    doc.addPage();
    doc.setTextColor(...DARK); doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
    doc.text(title, M, 24);
    doc.setDrawColor(...TERRA); doc.setLineWidth(0.8); doc.line(M, 27, W - M, 27);
    return 38;
  };
  const line = (label, val, yy) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
    doc.setTextColor(...GREY); doc.text(label, M, yy);
    doc.setTextColor(...DARK); doc.text(String(val), M + 70, yy);
  };

  // ── Zusammenfassung ──
  y = header('1 · Zusammenfassung');
  line('Funde gesamt:', finds.length, y); y += 8;
  line('Befunde:', contexts.length, y); y += 8;
  line('Tagebucheinträge:', diary.length, y); y += 8;
  line('Grabungen:', sites.length || '–', y); y += 8;
  line('Zeitraum:', dates.length ? `${dates[0]} – ${dates[dates.length - 1]}` : '–', y); y += 8;
  line('Verortet (GPS):', finds.filter((f) => f.latitude != null).length, y); y += 8;
  line('Proben:', finds.filter((f) => f.isSample).length, y); y += 8;

  const distro = (title, entries, yy) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(...DARK);
    doc.text(title, M, yy); yy += 7;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    if (!entries.length) { doc.setTextColor(...GREY); doc.text('keine Daten', M, yy); return yy + 8; }
    const max = entries[0][1];
    for (const [name, n] of entries.slice(0, 8)) {
      doc.setTextColor(...DARK); doc.text(`${name}`, M, yy);
      doc.setFillColor(...TERRA); doc.rect(M + 60, yy - 3, (n / max) * 70, 3.5, 'F');
      doc.setTextColor(...GREY); doc.text(String(n), M + 60 + (n / max) * 70 + 3, yy);
      yy += 6.5;
    }
    return yy + 4;
  };

  // ── Verteilungen ──
  y = header('2 · Verteilungen');
  y = distro('Nach Fundtyp', tally(finds, 'findType'), y);
  y = distro('Nach Material', tally(finds, 'material'), y);
  y = distro('Nach Status', tally(finds, 'status'), y);

  // ── Befunde ──
  if (contexts.length) {
    y = header('3 · Befunde');
    doc.setFontSize(10);
    for (const c of contexts) {
      if (y > 280) y = header('3 · Befunde (Forts.)');
      doc.setTextColor(...DARK); doc.setFont('helvetica', 'bold');
      doc.text(`${c.number || '–'}`, M, y);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(...GREY);
      doc.text(`${c.type || ''}${c.description ? ' · ' + c.description : ''}`.slice(0, 90), M + 25, y);
      y += 6;
    }
  }

  // ── Fundliste ──
  y = header('4 · Fundliste');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...GREY);
  doc.text('Inv.-Nr.', M, y); doc.text('Typ', M + 38, y); doc.text('Material', M + 78, y);
  doc.text('Epoche', M + 120, y); doc.text('Lagerort', M + 150, y);
  y += 2; doc.setDrawColor(220, 214, 204); doc.line(M, y, W - M, y); y += 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...DARK);
  for (const f of finds) {
    if (y > 285) {
      y = header('4 · Fundliste (Forts.)');
      doc.setFontSize(8.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...DARK);
    }
    doc.text(String(f.inventoryNumber || '–').slice(0, 18), M, y);
    doc.text(String(f.findType || '').slice(0, 20), M + 38, y);
    doc.text(String(f.material || '').slice(0, 22), M + 78, y);
    doc.text(String(f.epoch || '').slice(0, 16), M + 120, y);
    doc.text(String(f.storageLocation || '').slice(0, 26), M + 150, y);
    y += 5.2;
  }

  doc.save(`ardoc-grabungsbericht-${new Date().toISOString().slice(0, 10)}.pdf`);
}
