/**
 * Komprimiert ein Bild auf max. 1024px Breite/Höhe
 * und gibt es als JPEG-DataURL (Qualität 0.7) zurück.
 *
 * @param {File|Blob} file  – Bilddatei
 * @param {Object} opts
 * @param {number} opts.maxSize   – Max. Breite/Höhe in px (default: 1024)
 * @param {number} opts.quality   – JPEG-Qualität 0-1 (default: 0.7)
 * @returns {Promise<string>}     – data:image/jpeg;base64,...
 */
export function compressImage(file, { maxSize = 1024, quality = 0.7 } = {}) {
  return new Promise((resolve, reject) => {
    // Validierung
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Keine gültige Bilddatei.'));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));

    reader.onload = (e) => {
      const img = new Image();

      img.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));

      img.onload = () => {
        // Zielgröße berechnen (Seitenverhältnis beibehalten)
        let { width, height } = img;

        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height / width) * maxSize);
            width = maxSize;
          } else {
            width = Math.round((width / height) * maxSize);
            height = maxSize;
          }
        }

        // Canvas erstellen und zeichnen
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Als JPEG exportieren
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };

      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Komprimiert mehrere Bilder parallel.
 *
 * @param {File[]} files
 * @param {Object} opts
 * @returns {Promise<string[]>}  – Array von DataURLs
 */
export function compressImages(files, opts) {
  return Promise.all(files.map((f) => compressImage(f, opts)));
}
