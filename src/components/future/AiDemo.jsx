import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Play, RotateCcw, AlertTriangle, Sparkles, Database, Eye, BookOpen } from 'lucide-react';

const ANALYSIS_STEPS = [
  { text: 'Vergleiche mit Datenbank…', icon: Database, duration: 1000 },
  { text: 'Analysiere Oberflächenstruktur…', icon: Eye, duration: 1200 },
  { text: 'Prüfe Datierungskataloge…', icon: BookOpen, duration: 800 },
];

const MOCK_RESULT = {
  type: 'Terra Sigillata Teller, Dragendorff 32',
  dating: '150–250 n. Chr.',
  matches: '3 Treffer in der Datenbank',
  confidence: 87,
};

export default function AiDemo() {
  const [state, setState] = useState('idle'); // idle | analyzing | result
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const startDemo = () => {
    setState('analyzing');
    setStepIndex(0);
    setProgress(0);

    let elapsed = 0;
    const totalDuration = ANALYSIS_STEPS.reduce((s, step) => s + step.duration, 0);

    // Animate through steps
    const runStep = (idx) => {
      if (idx >= ANALYSIS_STEPS.length) {
        setState('result');
        setProgress(100);
        return;
      }

      setStepIndex(idx);
      const step = ANALYSIS_STEPS[idx];

      // Smoothly update progress
      const startProgress = (elapsed / totalDuration) * 100;
      elapsed += step.duration;
      const endProgress = (elapsed / totalDuration) * 100;

      // Increment progress in small steps
      const increment = (endProgress - startProgress) / 10;
      let current = startProgress;
      const progressInterval = setInterval(() => {
        current += increment;
        if (current >= endProgress) {
          current = endProgress;
          clearInterval(progressInterval);
        }
        setProgress(Math.round(current));
      }, step.duration / 10);

      timerRef.current = setTimeout(() => {
        clearInterval(progressInterval);
        runStep(idx + 1);
      }, step.duration);
    };

    runStep(0);
  };

  const reset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setState('idle');
    setStepIndex(0);
    setProgress(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <Bot size={20} className="text-terracotta" />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">KI-gestützte Funderkennung</h3>
          <p className="text-xs text-success font-medium">Teils umgesetzt · Demo zeigt den Ausblick</p>
        </div>
      </div>

      <p className="text-sm text-stein/70 mb-5 leading-relaxed">
        <span className="font-medium text-waldboden">Bereits in ARDOC:</span> Die Foto-Bestimmung
        schlägt aus dem Foto Fundtyp, Material und Epoche vor (on-device oder optional Cloud-KI) –
        die finale Entscheidung trifft der Mensch. Der automatische Abgleich mit einer großen
        Referenzdatenbank (ArchAIDE-Stil) bleibt als Ausblick und braucht ein trainiertes Fachmodell.
      </p>

      <AnimatePresence mode="wait">
        {/* ── Idle: Start-Button ─────────────── */}
        {state === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={startDemo}
              className="btn-primary flex items-center gap-2"
            >
              <Play size={16} />
              Demo starten
            </motion.button>
          </motion.div>
        )}

        {/* ── Analysing: Progress ─────────────── */}
        {state === 'analyzing' && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            {/* Fortschrittsbalken */}
            <div className="h-3 bg-sand-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-terracotta to-bernstein rounded-full"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            {/* Aktueller Schritt */}
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              >
                <Sparkles size={18} className="text-terracotta" />
              </motion.div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={stepIndex}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="text-sm font-medium text-waldboden"
                >
                  {ANALYSIS_STEPS[stepIndex]?.text}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Step indicators */}
            <div className="flex gap-2">
              {ANALYSIS_STEPS.map((step, i) => {
                const StepIcon = step.icon;
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all ${
                      i === stepIndex
                        ? 'bg-terracotta/10 text-terracotta font-semibold'
                        : i < stepIndex
                          ? 'bg-success/10 text-success'
                          : 'bg-sand-50 text-stein/30'
                    }`}
                  >
                    <StepIcon size={12} />
                    <span className="hidden sm:inline">Schritt {i + 1}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Result ──────────────────────────── */}
        {state === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Ergebnis-Karte */}
            <div className="bg-gradient-to-br from-sand-50 to-kalkstein rounded-xl p-5 border border-sand-100">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} className="text-terracotta" />
                <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">
                  KI-Analyse abgeschlossen
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-xs text-stein/50 block">Erkannter Typ</span>
                  <span className="text-sm font-semibold text-waldboden">{MOCK_RESULT.type}</span>
                </div>
                <div>
                  <span className="text-xs text-stein/50 block">Geschätzte Datierung</span>
                  <span className="text-sm font-semibold text-waldboden">{MOCK_RESULT.dating}</span>
                </div>
                <div>
                  <span className="text-xs text-stein/50 block">Ähnliche Funde</span>
                  <span className="text-sm font-semibold text-waldboden">{MOCK_RESULT.matches}</span>
                </div>
                <div>
                  <span className="text-xs text-stein/50 block">Konfidenz</span>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-sand-100 rounded-full overflow-hidden max-w-[180px]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${MOCK_RESULT.confidence}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="h-full bg-success rounded-full"
                      />
                    </div>
                    <span className="text-sm font-bold text-success">{MOCK_RESULT.confidence}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Human-in-the-Loop Warnung */}
            <div className="flex gap-3 p-4 bg-bernstein-50 border border-bernstein/20 rounded-xl">
              <AlertTriangle size={20} className="text-bernstein shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-waldboden mb-1">
                  Human-In-The-Loop
                </p>
                <p className="text-xs text-stein/70 leading-relaxed">
                  KI schlägt vor, der Mensch entscheidet. Menschliche Kontrolle bleibt essenziell –
                  kein blindes Vertrauen in Technik. Jedes KI-Ergebnis muss von Fachleuten
                  überprüft und bestätigt werden.
                </p>
              </div>
            </div>

            {/* Reset */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={reset}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <RotateCcw size={14} />
              Demo wiederholen
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
