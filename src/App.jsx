import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { ModeProvider } from './context/ModeContext';
import { ToastProvider } from './context/ToastContext';

// Layout
import AppShell from './components/layout/AppShell';
import SplashScreen from './components/layout/SplashScreen';
import LandingPage from './components/landing/LandingPage';
import ErrorBoundary from './components/shared/ErrorBoundary';
import Onboarding, { isOnboardingDone } from './components/onboarding/Onboarding';
import LicenseGate from './components/license/LicenseGate';
import { getLicenseStatus } from './lib/licenseService';

// Pages – per Lazy-Loading code-gesplittet, damit schwere Bibliotheken
// (three.js, recharts, jsPDF) nicht im Start-Bundle landen, sondern erst
// beim Öffnen der jeweiligen Seite geladen werden.
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const FindsListPage = lazy(() => import('./pages/FindsListPage'));
const RecordFindPage = lazy(() => import('./pages/RecordFindPage'));
const DiaryPage = lazy(() => import('./pages/DiaryPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const ExportPage = lazy(() => import('./pages/ExportPage'));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const FuturePage = lazy(() => import('./pages/FuturePage'));
const GroupsPage = lazy(() => import('./pages/GroupsPage'));
const StratigraphyPage = lazy(() => import('./pages/StratigraphyPage'));
const SurveyPage = lazy(() => import('./pages/SurveyPage'));
const PlanPage = lazy(() => import('./pages/PlanPage'));
const ScannerPage = lazy(() => import('./pages/ScannerPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const FindDetailPage = lazy(() => import('./pages/FindDetailPage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const SuggestionsInboxPage = lazy(() => import('./pages/SuggestionsInboxPage'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));

// DB seed
import { seedDatabase } from './seedData';

/**
 * App-Phasen:
 *   splash     → SplashScreen (2s)
 *   landing    → Landing Page (Login/Register/Demo)
 *   onboarding → Onboarding-Slides (nur beim allerersten Besuch im Demo-Modus)
 *   ready      → Hauptapp
 */
function AppContent() {
  const { isAuthenticated, loading: authLoading, isDemo } = useAuth();
  const [phase, setPhase] = useState('splash');
  const location = useLocation();
  const isPublicPage =
    location.pathname.startsWith('/katalog') || location.pathname.startsWith('/datenschutz');

  // Lizenzprüfung (Zahlungsabsicherung). Fail-open: bei Fehlern bleibt die App nutzbar.
  const [licenseValid, setLicenseValid] = useState(true);
  const [licenseInfo, setLicenseInfo] = useState(null);
  const checkLicense = useCallback(async () => {
    const s = await getLicenseStatus();
    setLicenseInfo(s);
    setLicenseValid(s.isValid !== false);
  }, []);
  useEffect(() => { checkLicense(); }, [checkLicense]);

  // Demo-Daten nur im Demo-Modus laden
  useEffect(() => {
    if (isDemo) {
      seedDatabase().catch((err) =>
        console.error('[ARDOC] Seed error:', err)
      );
    }
  }, [isDemo]);

  const handleSplashComplete = useCallback(() => {
    // Wait for auth to load before deciding
    if (authLoading) {
      // Will be handled by the effect below
      setPhase('auth-loading');
      return;
    }

    if (isAuthenticated) {
      // Already logged in or demo mode saved
      setPhase('ready');
    } else {
      setPhase('landing');
    }
  }, [authLoading, isAuthenticated]);

  // Handle transition when auth finishes loading (if splash ended first)
  useEffect(() => {
    if (phase === 'auth-loading' && !authLoading) {
      if (isAuthenticated) {
        setPhase('ready');
      } else {
        setPhase('landing');
      }
    }
  }, [phase, authLoading, isAuthenticated]);

  const handleLandingReady = useCallback(() => {
    // After login/register/demo: check if onboarding needed (demo only)
    if (!isOnboardingDone()) {
      setPhase('onboarding');
    } else {
      setPhase('ready');
    }
  }, []);

  const handleOnboardingComplete = useCallback(() => {
    setPhase('ready');
  }, []);

  // Logout handler: go back to landing
  const handleLogout = useCallback(() => {
    setPhase('landing');
  }, []);

  // Lizenz abgelaufen → Sperr-Bildschirm (Export bleibt möglich).
  if (!licenseValid) {
    return <LicenseGate info={licenseInfo} onRecheck={checkLicense} />;
  }

  // Öffentliche Seiten (Katalog, Datenschutz): ohne Login/Splash direkt erreichbar.
  if (isPublicPage) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/katalog" element={<CatalogPage />} />
          <Route path="/datenschutz" element={<PrivacyPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <AnimatePresence mode="wait">
        {phase === 'splash' && (
          <SplashScreen
            key="splash"
            onComplete={handleSplashComplete}
          />
        )}

        {(phase === 'landing' || phase === 'auth-loading') && (
          <LandingPage
            key="landing"
            onReady={handleLandingReady}
          />
        )}

        {phase === 'onboarding' && (
          <Onboarding
            key="onboarding"
            onComplete={handleOnboardingComplete}
          />
        )}
      </AnimatePresence>

      {/* Hauptapp – immer gemountet, aber unsichtbar während splash/landing/onboarding */}
      <div className={phase !== 'ready' ? 'hidden' : ''}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="funde" element={<FindsListPage />} />
            <Route path="funde/:id" element={<FindDetailPage />} />
            <Route path="erfassen" element={<RecordFindPage />} />
            <Route path="scannen" element={<ScannerPage />} />
            <Route path="tagebuch" element={<DiaryPage />} />
            <Route path="stratigraphie" element={<StratigraphyPage />} />
            <Route path="survey" element={<SurveyPage />} />
            <Route path="plan" element={<PlanPage />} />
            <Route path="vergleich" element={<ComparePage />} />
            <Route path="statistiken" element={<StatisticsPage />} />
            <Route path="export" element={<ExportPage />} />
            <Route path="features" element={<FeaturesPage />} />
            <Route path="gruppen" element={<GroupsPage />} />
            <Route path="vorschlaege" element={<SuggestionsInboxPage />} />
            <Route path="feedback" element={<FeedbackPage />} />
            <Route path="zukunft" element={<FuturePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ModeProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </ModeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
