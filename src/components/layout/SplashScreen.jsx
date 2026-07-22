import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Inline SVG Logo: Stilisiertes "A" mit integrierter Grabungskelle-Silhouette.
 */
function ArdocLogo({ size = 120 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Hintergrund-Kreis mit Erdton */}
      <circle cx="60" cy="60" r="58" fill="#3D2B1F" />
      <circle cx="60" cy="60" r="56" fill="none" stroke="#C75B39" strokeWidth="1" opacity="0.4" />

      {/* Schichtlinien (archäologische Schichten) */}
      <path d="M 20 75 Q 40 72, 60 74 Q 80 76, 100 73" stroke="#E8D5B7" strokeWidth="0.7" opacity="0.25" />
      <path d="M 18 82 Q 38 80, 60 81 Q 82 82, 102 79" stroke="#E8D5B7" strokeWidth="0.7" opacity="0.2" />
      <path d="M 16 89 Q 36 87, 60 88 Q 84 89, 104 86" stroke="#E8D5B7" strokeWidth="0.7" opacity="0.15" />

      {/* Stilisiertes "A" */}
      <path
        d="M 60 24 L 36 88 L 44 88 L 50 72 L 70 72 L 76 88 L 84 88 Z"
        fill="#F7F4F0"
        opacity="0.95"
      />
      {/* Querbalken des A */}
      <rect x="47" y="60" width="26" height="5" rx="1" fill="#3D2B1F" opacity="0.9" />

      {/* Grabungskelle – diagonal über das A gelegt */}
      <g transform="translate(62, 28) rotate(35)">
        {/* Klinge */}
        <path
          d="M 0 0 L -5 22 Q -3 26, 0 28 Q 3 26, 5 22 Z"
          fill="#C75B39"
          opacity="0.9"
        />
        {/* Übergang Klinge-Griff */}
        <rect x="-2.5" y="28" width="5" height="4" rx="1" fill="#D4A843" />
        {/* Griff */}
        <rect x="-2" y="32" width="4" height="18" rx="2" fill="#8B8680" />
        <rect x="-2" y="32" width="4" height="18" rx="2" fill="url(#handleGrad)" />
      </g>

      {/* Griff-Gradient */}
      <defs>
        <linearGradient id="handleGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6B5B50" />
          <stop offset="50%" stopColor="#8B8680" />
          <stop offset="100%" stopColor="#6B5B50" />
        </linearGradient>
      </defs>

      {/* Feiner Goldring */}
      <circle cx="60" cy="60" r="52" fill="none" stroke="#D4A843" strokeWidth="0.5" opacity="0.3" />
    </svg>
  );
}

/**
 * SplashScreen – Zeigt sich beim Start mit eleganter Animation.
 * @param {Function} onComplete – wird aufgerufen wenn der Splash fertig ist
 */
export default function SplashScreen({ onComplete }) {
  const [phase, setPhase] = useState('in'); // in | hold | out

  useEffect(() => {
    // Phase: in (0-0.6s) → hold (0.6-2s) → out (2-2.5s)
    const holdTimer = setTimeout(() => setPhase('hold'), 600);
    const outTimer = setTimeout(() => setPhase('out'), 2000);
    const doneTimer = setTimeout(() => onComplete(), 2500);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(outTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{
            background: 'linear-gradient(170deg, #3D2B1F 0%, #5C4330 40%, #3D2B1F 100%)',
          }}
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === 'out' ? 0 : 1 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {/* Dezente Textur-Overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `repeating-linear-gradient(
                0deg, transparent, transparent 3px, rgba(247,244,240,0.5) 3px, rgba(247,244,240,0.5) 4px
              )`,
            }}
          />

          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <ArdocLogo size={120} />
          </motion.div>

          {/* App-Name */}
          <motion.h1
            className="font-serif text-kalkstein text-4xl mt-6 tracking-wide"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            ARDOC
          </motion.h1>

          {/* Untertitel */}
          <motion.p
            className="text-sand/60 text-sm mt-2 tracking-widest uppercase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            Archaeological Documentation
          </motion.p>

          {/* Dezente Linie */}
          <motion.div
            className="w-12 h-px bg-terracotta/40 mt-6"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.8, duration: 0.6, ease: 'easeOut' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Exportiere das Logo separat für Wiederverwendung
export { ArdocLogo };
