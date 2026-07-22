import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudOff, RefreshCw, AlertTriangle, X } from 'lucide-react';
import db from '../../db';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { flushQueue, isSyncEnabled, getSyncError, clearSyncError } from '../../lib/syncService';
import { useI18n } from '../../i18n/i18n';

/**
 * Kleiner Status-Hinweis oben mittig:
 * - Offline: zeigt an, dass Änderungen lokal gespeichert werden.
 * - Wieder online mit offenen Änderungen: zeigt die Synchronisation an
 *   und stößt das Abarbeiten der Warteschlange an.
 * - Cloud-Sync-Fehler (z.B. fehlende Spalte / RLS): roter Hinweis, damit
 *   Datenverlust nicht still bleibt. Lokal gespeichert ist trotzdem alles.
 * - Online & nichts offen: nichts sichtbar.
 */
export default function OfflineIndicator() {
  const online = useOnlineStatus();
  const { t } = useI18n();
  const pending = useLiveQuery(() => db.syncQueue.count(), [], 0);
  const [syncError, setSyncError] = useState(() => getSyncError());

  useEffect(() => {
    if (online && pending > 0 && isSyncEnabled()) {
      flushQueue().catch(() => {});
    }
  }, [online, pending]);

  useEffect(() => {
    const onErr = (e) => setSyncError(e.detail || null);
    window.addEventListener('ardoc-sync-error', onErr);
    return () => window.removeEventListener('ardoc-sync-error', onErr);
  }, []);

  // Fehler hat Vorrang vor dem reinen Sync-/Offline-Hinweis.
  const state = syncError ? 'error' : !online ? 'offline' : pending > 0 ? 'syncing' : null;

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          key={state}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw]"
        >
          {state === 'error' ? (
            <div
              role="alert"
              className="flex items-start gap-2 px-3.5 py-2 rounded-xl shadow-lg text-xs font-medium bg-error-700 text-white"
            >
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              <span className="leading-snug">
                {t('off.syncError')}
                {syncError?.message ? <span className="block opacity-80 font-normal">{syncError.message}</span> : null}
              </span>
              <button
                type="button"
                aria-label={t('common.close')}
                onClick={() => { clearSyncError(); setSyncError(null); }}
                className="ml-1 shrink-0 rounded p-0.5 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full shadow-lg text-xs font-medium backdrop-blur-md ${
                state === 'offline'
                  ? 'bg-bernstein text-waldboden'
                  : 'bg-info-700 text-white'
              }`}
            >
              {state === 'offline' ? (
                <>
                  <CloudOff size={14} />
                  <span>{t('off.offline')}</span>
                </>
              ) : (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  <span>
                    {t('off.syncing')} {pending} {pending === 1 ? t('off.change') : t('off.changes')}…
                  </span>
                </>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
