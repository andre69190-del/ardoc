/**
 * ARDOC – CSV-Export Utility
 *
 * Exportiert Funde als UTF-8 CSV mit BOM (für korrekte Umlaute in Excel).
 */

const CSV_COLUMNS = [
  { key: 'inventoryNumber', header: 'Inventarnummer' },
  { key: 'siteName',        header: 'Grabung' },
  { key: 'context',         header: 'Befund/Schicht' },
  { key: 'findType',        header: 'Fundtyp' },
  { key: 'material',        header: 'Material' },
  { key: 'findDate',        header: 'Funddatum' },
  { key: 'finder',          header: 'Finder:in' },
  { key: 'condition',       header: 'Erhaltung' },
  { key: 'status',          header: 'Status' },
  { key: 'lengthMm',        header: 'Länge (mm)' },
  { key: 'widthMm',         header: 'Breite (mm)' },
  { key: 'heightMm',        header: 'Höhe (mm)' },
  { key: 'weightG',         header: 'Gewicht (g)' },
  { key: 'latitude',        header: 'Breitengrad' },
  { key: 'longitude',       header: 'Längengrad' },
  { key: 'gpsAccuracy',     header: 'Lage-Genauigkeit (±m)' },
  { key: 'coordMethod',     header: 'Mess-Methode' },
  { key: 'coordCrs',        header: 'Koordinatensystem' },
  { key: 'color',           header: 'Farbe' },
  { key: 'surface',         header: 'Oberfläche' },
  { key: 'interpretation',  header: 'Interpretation' },
  { key: 'joins',           header: 'Anpassungen', get: (f) => Array.isArray(f.joins) ? f.joins.join('; ') : '' },
  { key: 'notes',           header: 'Bemerkungen' },
];

function escapeCsv(val) {
  if (val == null || val === '') return '';
  const str = String(val);
  // Felder mit Komma, Anführungszeichen oder Zeilenumbruch in Anführungszeichen setzen
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generiert eine CSV-Datei aus den übergebenen Funden und löst den Download aus.
 * @param {Array} finds – Array von Fund-Objekten
 * @param {string} filename – Dateiname (default: ardoc-export.csv)
 */
export function exportFindsAsCsv(finds, filename = 'ardoc-export.csv') {
  // Header-Zeile
  const header = CSV_COLUMNS.map((c) => escapeCsv(c.header)).join(',');

  // Datenzeilen
  const rows = finds.map((find) =>
    CSV_COLUMNS.map((c) => escapeCsv(c.get ? c.get(find) : find[c.key])).join(',')
  );

  // UTF-8 BOM + Header + Rows
  const bom = '\uFEFF';
  const csv = bom + header + '\n' + rows.join('\n');

  // Blob erstellen und Download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
