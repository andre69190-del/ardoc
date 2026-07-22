import { useRef, Suspense } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

// Platzhalter, während eine lazy geladene Seite ankommt.
function PageFallback() {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="w-7 h-7 rounded-full border-2 border-terracotta/30 border-t-terracotta animate-spin" />
    </div>
  );
}

/**
 * Wraps React Router's Outlet with Framer Motion page transitions.
 *
 * React Router's useOutlet() returns null during route transitions,
 * which breaks exit animations. We freeze the last valid outlet in a
 * ref so AnimatePresence can still render it during the exit phase.
 */
function FrozenOutlet() {
  const outlet = useOutlet();
  const frozenRef = useRef(outlet);

  // Only update when we get a new non-null outlet
  if (outlet) {
    frozenRef.current = outlet;
  }

  return frozenRef.current;
}

export default function AnimatedOutlet() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        <Suspense fallback={<PageFallback />}>
          <FrozenOutlet />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
