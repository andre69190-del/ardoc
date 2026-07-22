import { supabase } from './supabase';

const BUCKET = 'find-photos';

/**
 * ARDOC Storage Service
 *
 * Handhabt das Hochladen/Herunterladen von Fund-Fotos zu/von Supabase Storage.
 * Fotos werden als base64 data-URLs lokal gespeichert und bei Sync
 * in den Storage-Bucket hochgeladen.
 *
 * Dateistruktur im Bucket: {user_id}/{find_local_id}/{timestamp}_{label}.jpg
 */

/**
 * Konvertiert einen base64 data-URL in einen Blob.
 */
function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

/**
 * Prüft ob ein String ein base64 data-URL ist.
 */
function isDataUrl(str) {
  return typeof str === 'string' && str.startsWith('data:');
}

/**
 * Prüft ob ein String eine Supabase Storage-URL oder ein Storage-Pfad ist.
 */
function isStoragePath(str) {
  return typeof str === 'string' && !str.startsWith('data:') && str.includes('/');
}

/**
 * Lädt ein einzelnes Foto in Supabase Storage hoch.
 * @returns {string} Der Storage-Pfad (relativ zum Bucket)
 */
export async function uploadPhoto(userId, findLocalId, label, dataUrl) {
  if (!isDataUrl(dataUrl)) {
    // Bereits ein Storage-Pfad, nichts zu tun
    return dataUrl;
  }

  try {
    const blob = dataUrlToBlob(dataUrl);
    const safeLabel = label.replace(/[^a-zA-Z0-9äöüÄÖÜß_-]/g, '_');
    const timestamp = Date.now();
    const path = `${userId}/${findLocalId}/${timestamp}_${safeLabel}.jpg`;

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .upload(path, blob, {
        contentType: 'image/jpeg',
        cacheControl: '31536000', // 1 year cache
        upsert: false,
      });

    if (error) {
      console.error('[ARDOC Storage] Upload error:', error);
      return null; // Fallback: Foto wird als base64 im JSON gespeichert
    }

    console.log('[ARDOC Storage] Uploaded:', path);
    return data.path;
  } catch (err) {
    console.error('[ARDOC Storage] Upload failed:', err);
    return null;
  }
}

/**
 * Lädt alle Fotos eines Funds hoch und gibt das aktualisierte Photos-Array zurück.
 * Fotos die bereits hochgeladen wurden (Storage-Pfad statt base64) werden übersprungen.
 *
 * @returns {Array<{label: string, storagePath: string}>} Photos mit Storage-Pfaden
 */
export async function uploadFindPhotos(userId, findLocalId, photos) {
  if (!photos || photos.length === 0) return [];

  const uploaded = await Promise.all(
    photos.map(async (photo) => {
      const dataUrl = photo.dataUrl || photo.storagePath;

      if (!dataUrl) return photo;

      // Bereits hochgeladen?
      if (photo.storagePath && !isDataUrl(photo.storagePath)) {
        return photo;
      }

      // base64 → Storage
      if (isDataUrl(dataUrl)) {
        const path = await uploadPhoto(userId, findLocalId, photo.label || 'foto', dataUrl);
        if (path) {
          return { label: photo.label, storagePath: path };
        }
      }

      // Fallback: base64 beibehalten (wird als JSON in DB gespeichert)
      return photo;
    })
  );

  return uploaded;
}

/**
 * Lädt ein Foto aus Supabase Storage herunter und gibt es als base64 data-URL zurück.
 */
export async function downloadPhoto(storagePath) {
  if (!storagePath || isDataUrl(storagePath)) {
    return storagePath; // Bereits ein data-URL
  }

  try {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .download(storagePath);

    if (error) {
      console.error('[ARDOC Storage] Download error:', error);
      return null;
    }

    // Blob → base64 data-URL
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(data);
    });
  } catch (err) {
    console.error('[ARDOC Storage] Download failed:', err);
    return null;
  }
}

/**
 * Lädt alle Fotos eines Funds herunter und konvertiert Storage-Pfade zu base64.
 * Für die lokale Anzeige in der App.
 *
 * @returns {Array<{label: string, dataUrl: string}>} Photos mit base64 data-URLs
 */
export async function downloadFindPhotos(photos) {
  if (!photos || photos.length === 0) return [];

  const downloaded = await Promise.all(
    photos.map(async (photo) => {
      // Hat schon einen dataUrl? Direkt zurückgeben
      if (photo.dataUrl && isDataUrl(photo.dataUrl)) {
        return photo;
      }

      // Storage-Pfad → base64
      const storagePath = photo.storagePath || photo.dataUrl;
      if (storagePath && isStoragePath(storagePath)) {
        const dataUrl = await downloadPhoto(storagePath);
        if (dataUrl) {
          return { label: photo.label, dataUrl, storagePath };
        }
      }

      return photo;
    })
  );

  return downloaded;
}

/**
 * Löscht alle Fotos eines Funds aus Supabase Storage.
 */
export async function deleteFindPhotos(userId, findLocalId) {
  try {
    const prefix = `${userId}/${findLocalId}/`;
    const { data: files, error: listError } = await supabase.storage
      .from(BUCKET)
      .list(prefix.slice(0, -1)); // list needs folder path without trailing slash

    if (listError || !files || files.length === 0) return;

    const paths = files.map((f) => `${prefix}${f.name}`);
    const { error } = await supabase.storage.from(BUCKET).remove(paths);

    if (error) {
      console.error('[ARDOC Storage] Delete error:', error);
    } else {
      console.log(`[ARDOC Storage] Deleted ${paths.length} photos for find ${findLocalId}`);
    }
  } catch (err) {
    console.error('[ARDOC Storage] Delete failed:', err);
  }
}
