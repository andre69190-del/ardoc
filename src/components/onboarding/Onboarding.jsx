import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, ArrowLeftRight, Rocket, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

const STORAGE_KEY = 'ardoc-onboarding-done';

const slides = [
  {
    icon: Camera,
    color: '#C75B39',
    titleKey: 'ob.s1.t',
    descKey: 'ob.s1.d',
    illustration: (
      <svg viewBox="0 0 200 120" className="w-full max-w-[200px]" fill="none">
        {/* Stylized camera capturing a pottery shard */}
        <rect x="55" y="20" width="90" height="65" rx="8" fill="#3D2B1F" opacity="0.1" />
        <rect x="60" y="25" width="80" height="55" rx="6" fill="#F7F4F0" stroke="#3D2B1F" strokeWidth="1.5" />
        <circle cx="100" cy="52" r="16" fill="none" stroke="#C75B39" strokeWidth="2" />
        <circle cx="100" cy="52" r="8" fill="#C75B39" opacity="0.2" />
        {/* Flash */}
        <rect x="80" y="22" width="12" height="5" rx="2" fill="#D4A843" />
        {/* Pottery shard below */}
        <path d="M 75 100 Q 85 92, 100 95 Q 115 98, 125 100 Q 120 110, 100 112 Q 80 110, 75 100 Z" fill="#C75B39" opacity="0.3" />
        <path d="M 85 100 Q 95 96, 100 97 Q 110 98, 115 100" stroke="#C75B39" strokeWidth="1" fill="none" />
      </svg>
    ),
  },
  {
    icon: ArrowLeftRight,
    color: '#5B8C5A',
    titleKey: 'ob.s2.t',
    descKey: 'ob.s2.d',
    illustration: (
      <svg viewBox="0 0 200 120" className="w-full max-w-[200px]" fill="none">
        {/* Field side */}
        <rect x="10" y="30" width="75" height="70" rx="6" fill="#5B8C5A" opacity="0.12" />
        <text x="47" y="55" textAnchor="middle" fontSize="10" fill="#5B8C5A" fontWeight="600">Feld</text>
        <text x="47" y="70" textAnchor="middle" fontSize="20">🏕️</text>
        {/* Arrow */}
        <path d="M 92 65 L 108 65" stroke="#D4A843" strokeWidth="2" markerEnd="url(#arrowR)" />
        <path d="M 108 72 L 92 72" stroke="#D4A843" strokeWidth="2" markerEnd="url(#arrowL)" />
        <defs>
          <marker id="arrowR" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M 0 0 L 6 3 L 0 6 Z" fill="#D4A843" />
          </marker>
          <marker id="arrowL" markerWidth="6" markerHeight="6" refX="1" refY="3" orient="auto">
            <path d="M 6 0 L 0 3 L 6 6 Z" fill="#D4A843" />
          </marker>
        </defs>
        {/* Lab side */}
        <rect x="115" y="30" width="75" height="70" rx="6" fill="#5B7B8C" opacity="0.12" />
        <text x="152" y="55" textAnchor="middle" fontSize="10" fill="#5B7B8C" fontWeight="600">Labor</text>
        <text x="152" y="70" textAnchor="middle" fontSize="20">🔬</text>
      </svg>
    ),
  },
  {
    icon: Rocket,
    color: '#D4A843',
    titleKey: 'ob.s3.t',
    descKey: 'ob.s3.d',
    illustration: (
      <svg viewBox="0 0 200 120" className="w-full max-w-[200px]" fill="none">
        {/* Layers / strata */}
        <rect x="30" y="85" width="140" height="12" rx="2" fill="#E8D5B7" opacity="0.5" />
        <rect x="30" y="73" width="140" height="12" rx="2" fill="#D4A843" opacity="0.3" />
        <rect x="30" y="61" width="140" height="12" rx="2" fill="#C75B39" opacity="0.2" />
        {/* Rising discovery */}
        <circle cx="100" cy="40" r="20" fill="#D4A843" opacity="0.15" />
        <circle cx="100" cy="40" r="12" fill="#D4A843" opacity="0.25" />
        <text x="100" y="46" textAnchor="middle" fontSize="16">✨</text>
        {/* Sparkle lines */}
        <line x1="100" y1="15" x2="100" y2="22" stroke="#D4A843" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="78" y1="25" x2="83" y2="30" stroke="#D4A843" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="122" y1="25" x2="117" y2="30" stroke="#D4A843" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

/**
 * Prüft ob Onboarding bereits abgeschlossen wurde.
 */
export function isOnboardingDone() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function markOnboardingDone() {
  try {
    localStorage.setItem(STORAGE_KEY, 'true');
  } catch {}
}

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 200 : -200, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction > 0 ? -200 : 200, opacity: 0 }),
};

/**
 * Onboarding – 3 Slides mit Swipe/Next-Button Unterstützung.
 */
export default function Onboarding({ onComplete }) {
  const { t } = useI18n();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback((index) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  }, [current]);

  const next = useCallback(() => {
    if (current < slides.length - 1) {
      setDirection(1);
      setCurrent((c) => c + 1);
    }
  }, [current]);

  const finish = useCallback(() => {
    markOnboardingDone();
    onComplete();
  }, [onComplete]);

  const skip = useCallback(() => {
    markOnboardingDone();
    onComplete();
  }, [onComplete]);

  const slide = slides[current];
  const isLast = current === slides.length - 1;
  const Icon = slide.icon;

  return (
    <motion.div
      className="fixed inset-0 z-40 bg-kalkstein flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Skip-Button */}
      {!isLast && (
        <motion.button
          className="absolute top-4 right-4 safe-top safe-right px-3 py-1.5 text-sm text-stein hover:text-waldboden transition-colors z-10"
          onClick={skip}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {t('ob.skip')}
        </motion.button>
      )}

      {/* Slide Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center max-w-sm"
          >
            {/* Icon */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
              style={{ backgroundColor: `${slide.color}15` }}
            >
              <Icon size={32} color={slide.color} strokeWidth={1.5} />
            </div>

            {/* Illustration */}
            <div className="mb-6 flex justify-center">
              {slide.illustration}
            </div>

            {/* Title */}
            <h2 className="font-serif text-2xl text-waldboden mb-3">
              {t(slide.titleKey)}
            </h2>

            {/* Description */}
            <p className="text-stein leading-relaxed text-[15px]">
              {t(slide.descKey)}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom: Dots + Button */}
      <div className="pb-10 safe-bottom px-8 flex flex-col items-center gap-6">
        {/* Dots */}
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-6 bg-terracotta'
                  : 'w-2 bg-stein/25 hover:bg-stein/40'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Action Button */}
        {isLast ? (
          <motion.button
            className="btn-primary w-full max-w-xs py-3 text-base"
            onClick={finish}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {t('ob.start')}
          </motion.button>
        ) : (
          <button
            className="btn-secondary w-full max-w-xs py-3 text-base flex items-center justify-center gap-2"
            onClick={next}
          >
            {t('ob.next')}
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
