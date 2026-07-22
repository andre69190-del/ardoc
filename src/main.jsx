import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { LanguageProvider } from './i18n/i18n';
import './lib/installPrompt'; // PWA-Install-Event früh abfangen (vor React-Mount)
import { initTheme } from './lib/theme';
import './index.css';

// Theme (hell/dunkel/system) vor dem Rendern anwenden – verhindert Aufblitzen.
initTheme();

// Selbstheilung bei veralteten Programmteilen nach einem Deploy:
// Lädt das alte App-Gerüst einen nicht mehr existierenden Chunk (neue Dateinamen),
// kommt „Failed to fetch dynamically imported module". Dann einmalig neu laden,
// um das frische Gerüst zu holen. Die Einmal-Sperre verhindert Endlos-Reloads.
function recoverFromStaleChunk(reason) {
  const msg = String(reason?.message || reason || '');
  // Nur bei echten Chunk-/Modul-Ladefehlern reagieren – NICHT bei normalem
  // „Failed to fetch" (z. B. Netzfehler einer API-Anfrage), sonst Fehl-Reloads.
  if (!/dynamically imported module|Importing a module script failed|error loading dynamically imported/i.test(msg)) return;
  try {
    if (sessionStorage.getItem('ardoc-chunk-reloaded')) return;
    sessionStorage.setItem('ardoc-chunk-reloaded', '1');
  } catch { /* ignore */ }
  // Caches leeren, damit das alte Gerüst nicht erneut bedient wird, dann neu laden.
  if ('caches' in window) {
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .finally(() => window.location.reload());
  } else {
    window.location.reload();
  }
}
window.addEventListener('vite:preloadError', (e) => recoverFromStaleChunk(e?.payload));
window.addEventListener('unhandledrejection', (e) => recoverFromStaleChunk(e?.reason));
// Hinweis: Die Einmal-Sperre bleibt pro Sitzung bestehen (max. ein Auto-Reload),
// damit ein echter Serverfehler keinen Endlos-Reload auslöst.

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
);
