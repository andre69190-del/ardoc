import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { enableSync, disableSync, pushAllToSupabase, initOfflineSync } from '../lib/syncService';

const AuthContext = createContext(null);

const LS_MODE_KEY = 'ardoc-auth-mode'; // 'demo' | 'auth'

/**
 * AuthProvider – verwaltet Authentifizierung (Supabase) und Demo-Modus.
 *
 * - Demo-Modus: Kein Account nötig, alle Daten lokal (IndexedDB), kein Sync
 * - Auth-Modus: Supabase Auth (E-Mail/Passwort), Daten werden mit Supabase synchronisiert
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [authMode, setAuthMode] = useState(null); // null = not decided, 'demo', 'auth'

  // Beim Start: gespeicherten Modus + Supabase Session laden
  useEffect(() => {
    // Offline-Sync vorbereiten: bei Wiederverbindung Warteschlange abarbeiten.
    initOfflineSync();

    const init = async () => {
      try {
        const savedMode = localStorage.getItem(LS_MODE_KEY);

        if (savedMode === 'demo') {
          setIsDemo(true);
          setAuthMode('demo');
          disableSync();
          setLoading(false);
          return;
        }

        // Check Supabase session
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (currentSession) {
          setSession(currentSession);
          setUser(currentSession.user);
          setAuthMode('auth');
          localStorage.setItem(LS_MODE_KEY, 'auth');
          // Sync im HINTERGRUND aktivieren (nicht awaiten!), damit die App sofort
          // startet und nicht am Daten-/Foto-Abruf hängen bleibt.
          enableSync(currentSession.user.id).catch((e) => console.warn('[ARDOC] Sync init:', e?.message || e));
        } else if (savedMode === 'auth') {
          // Session expired, show landing again
          localStorage.removeItem(LS_MODE_KEY);
          setAuthMode(null);
          disableSync();
        }
      } catch (err) {
        console.error('[ARDOC] Auth init error:', err);
      } finally {
        setLoading(false);
      }
    };

    init();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user || null);

      if (newSession?.user) {
        // WICHTIG: enableSync NICHT hier awaiten und NICHT direkt im
        // onAuthStateChange-Callback Supabase-DB-Aufrufe starten – sonst wartet
        // der Daten-Pull auf die Auth-Sperre, die dieser Callback hält
        // (Deadlock → „Pulling data…" hängt). Deshalb außerhalb des Callbacks
        // ausführen (setTimeout) und nicht blockieren.
        setTimeout(() => {
          enableSync(newSession.user.id).catch((e) => console.warn('[ARDOC] Sync:', e?.message || e));
        }, 0);
      } else {
        disableSync();
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  // ── Sign Up ────────────────────────────
  const signUp = useCallback(async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        // Bestätigungslink kehrt zu der Adresse zurück, von der aus registriert wurde
        // (statt Supabase-Standard localhost:3000). Origin muss in Supabase unter
        // Authentication -> URL Configuration -> Redirect URLs erlaubt sein.
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      },
    });
    if (error) throw error;
    setAuthMode('auth');
    localStorage.setItem(LS_MODE_KEY, 'auth');

    // Sync + Upload lokaler Demo-Daten im Hintergrund (nicht awaiten),
    // damit die Registrierung sofort abschließt und nicht hängen bleibt.
    if (data.user) {
      enableSync(data.user.id)
        .then(() => pushAllToSupabase())
        .catch((e) => console.warn('[ARDOC] Sync signup:', e?.message || e));
    }

    return data;
  }, []);

  // ── Sign In ────────────────────────────
  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    setAuthMode('auth');
    localStorage.setItem(LS_MODE_KEY, 'auth');

    // Sync im Hintergrund (nicht awaiten) → Login schließt sofort ab,
    // Daten laden danach nach; Fehler erscheinen über die Sync-Anzeige.
    if (data.user) {
      enableSync(data.user.id).catch((e) => console.warn('[ARDOC] Sync:', e?.message || e));
    }

    return data;
  }, []);

  // ── Sign Out ───────────────────────────
  const signOut = useCallback(async () => {
    disableSync();

    if (isDemo) {
      setIsDemo(false);
      setAuthMode(null);
      localStorage.removeItem(LS_MODE_KEY);
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setSession(null);
    setAuthMode(null);
    localStorage.removeItem(LS_MODE_KEY);
  }, [isDemo]);

  // ── Start Demo ─────────────────────────
  const startDemo = useCallback(() => {
    setIsDemo(true);
    setAuthMode('demo');
    localStorage.setItem(LS_MODE_KEY, 'demo');
    disableSync(); // Kein Sync im Demo-Modus
  }, []);

  const isAuthenticated = isDemo || !!user;

  const value = {
    user,
    session,
    loading,
    isDemo,
    isAuthenticated,
    authMode,
    signUp,
    signIn,
    signOut,
    startDemo,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
