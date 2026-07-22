/**
 * Globaler PWA-Installations-Manager.
 *
 * Das `beforeinstallprompt`-Event feuert oft schon beim Laden – bevor eine
 * React-Komponente gemountet ist. Darum fangen wir es hier auf Modulebene ab
 * (dieses Modul wird in main.jsx importiert, also sehr früh) und merken uns das
 * Event. Banner und Einstellungen lesen den Zustand über subscribe()/getState().
 */

let deferredPrompt = null;
let installed = false;
const listeners = new Set();

export function isStandalone() {
  try {
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
      window.navigator.standalone === true ||
      document.referrer.startsWith('android-app://')
    );
  } catch {
    return false;
  }
}

export function isIOS() {
  try {
    const ua = window.navigator.userAgent || '';
    const iOSDevice = /iphone|ipad|ipod/i.test(ua);
    const iPadOS = ua.includes('Macintosh') && 'ontouchend' in document;
    // Nur Safari kann auf iOS installieren (kein Chrome/Firefox-iOS-Workflow)
    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    return (iOSDevice || iPadOS) && isSafari;
  } catch {
    return false;
  }
}

function emit() {
  for (const cb of listeners) {
    try { cb(getInstallState()); } catch { /* ignore */ }
  }
}

export function getInstallState() {
  const isInstalled = installed || isStandalone();
  return {
    installed: isInstalled,
    canInstall: !isInstalled && !!deferredPrompt, // echtes Event vorhanden (Android/Desktop)
    iosHint: !isInstalled && !deferredPrompt && isIOS(), // iOS: nur manueller Hinweis möglich
  };
}

export function subscribeInstall(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/**
 * Löst die echte Installation aus. Muss aus einem Klick/Tap heraus aufgerufen
 * werden (User-Geste). Gibt 'accepted' | 'dismissed' | 'unavailable' zurück.
 */
export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable';
  try {
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (choice?.outcome === 'accepted') installed = true;
    emit();
    return choice?.outcome || 'dismissed';
  } catch {
    deferredPrompt = null;
    emit();
    return 'unavailable';
  }
}

// Listener so früh wie möglich registrieren (Modul-Import in main.jsx).
if (typeof window !== 'undefined') {
  if (isStandalone()) installed = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installed = false;
    emit();
  });

  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    emit();
  });

  // Falls der Anzeigemodus wechselt (Installation/Deinstallation erkennen)
  try {
    window.matchMedia('(display-mode: standalone)').addEventListener?.('change', (ev) => {
      if (ev.matches) { installed = true; deferredPrompt = null; emit(); }
    });
  } catch { /* ignore */ }
}
