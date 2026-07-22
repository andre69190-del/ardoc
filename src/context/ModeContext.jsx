import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ModeContext = createContext(null);

const STORAGE_KEY = 'ardoc-mode-override';
const BREAKPOINT = 1024; // Großzügiger: alles unter 1024px = Feld

/**
 * Erkennt ob es sich um ein mobiles Gerät handelt.
 * Kombiniert Bildschirmbreite + Touch-Fähigkeit + UserAgent.
 */
function detectIsMobile() {
  if (typeof window === 'undefined') return false;

  const isNarrow = window.innerWidth < BREAKPOINT;
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const mobileUA = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );

  // Mobil wenn: schmaler Bildschirm ODER (Touch-Gerät mit mobilem UA)
  return isNarrow || (hasTouch && mobileUA);
}

/**
 * Erkennt ob wir im Feld-Modus (mobil) oder Labor-Modus (Desktop) sind.
 * - Auto-Detection basierend auf Bildschirmbreite + Touch + UserAgent
 * - Manueller Override wird in localStorage gespeichert
 */
export function ModeProvider({ children }) {
  const [override, setOverride] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || null;
    } catch {
      return null;
    }
  });

  const [screenMode, setScreenMode] = useState(() =>
    detectIsMobile() ? 'field' : 'lab'
  );

  // Bildschirmbreite beobachten
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${BREAKPOINT - 1}px)`);
    const handler = () => setScreenMode(detectIsMobile() ? 'field' : 'lab');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const mode = override || screenMode;

  const setMode = useCallback((newMode) => {
    if (newMode === null) {
      // Reset to auto-detection
      setOverride(null);
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
    } else {
      setOverride(newMode);
      try { localStorage.setItem(STORAGE_KEY, newMode); } catch {}
    }
  }, []);

  const value = {
    mode,
    setMode,
    isField: mode === 'field',
    isLab: mode === 'lab',
    isOverridden: override !== null,
    screenMode, // the auto-detected mode
  };

  return (
    <ModeContext.Provider value={value}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error('useMode must be used within ModeProvider');
  return ctx;
}
