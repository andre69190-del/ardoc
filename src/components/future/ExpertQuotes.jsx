import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';

const QUOTES = [
  {
    text: 'Das größte Problem ist die Übertragung von Daten — z.B. von einem handschriftlichen Fundzettel in eine digitale Liste. Kontrollierte Vokabulare sind unheimlich wichtig.',
    author: 'M. Schrickel',
    org: 'Landesamt für Denkmalpflege BW',
  },
  {
    text: 'Ein Dachziegel kann auch nur als Ziegel benannt sein. Leistet man sich einen Rechtschreibfehler, ist die Verwirrung komplett — aus Datensicht sind es unterschiedliche Datensätze.',
    author: 'M. Schrickel',
    org: 'Landesamt für Denkmalpflege BW',
  },
  {
    text: 'Je perfekter die Dokumentation, desto besser – denn was einmal ausgegraben ist, ist unwiderruflich verschwunden.',
    author: 'Jens',
    org: 'Deutsches Archäologisches Institut Berlin',
  },
  {
    text: 'KI könnte die Dokumentation erleichtern, z.B. bei Grabungstagebuch und Aufnahme von Funden in die Datenbank.',
    author: 'J. Gödde',
    org: 'Ruhr-Universität Bochum',
  },
  {
    text: 'Menschliche Kontrolle muss immer möglich sein – kein blindes Vertrauen in Technik.',
    author: 'K. Schwarzkogler',
    org: 'Bundesdenkmalamt Wien',
  },
  {
    text: 'Die Datierung und Erkennung mittels KI – ein Fund wird aufgenommen und mit einer Datenbank verglichen.',
    author: 'M. Hagner',
    org: 'ArchaeoBW GmbH',
  },
  {
    text: 'Digitale Werkzeuge hängen leider sehr vom Budget ab.',
    author: 'L. Pösendorfer',
    org: 'Museum Argentum',
  },
];

export default function ExpertQuotes() {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
    setTimeout(checkScroll, 400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="card p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-waldboden/10 flex items-center justify-center">
            <Quote size={20} className="text-waldboden" />
          </div>
          <div>
            <h3 className="font-serif text-lg text-waldboden">Stimmen aus der Forschung</h3>
            <p className="text-xs text-stein/50">Aus unseren Experteninterviews</p>
          </div>
        </div>

        {/* Navigation arrows */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => scroll(-1)}
            disabled={!canScrollLeft}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-sand-50 transition-colors disabled:opacity-20"
          >
            <ChevronLeft size={18} className="text-stein" />
          </button>
          <button
            onClick={() => scroll(1)}
            disabled={!canScrollRight}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-sand-50 transition-colors disabled:opacity-20"
          >
            <ChevronRight size={18} className="text-stein" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-4 overflow-x-auto scrollbar-hidden pb-2 -mx-1 px-1 snap-x snap-mandatory"
      >
        {QUOTES.map((q, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="min-w-[280px] max-w-[320px] snap-start shrink-0
                       bg-gradient-to-br from-sand-50 to-kalkstein rounded-xl p-5
                       border border-sand-100"
          >
            {/* Große Anführungszeichen */}
            <span className="font-serif text-4xl text-terracotta/30 leading-none block -mb-2">
              &ldquo;
            </span>

            {/* Zitat */}
            <p className="font-serif text-sm text-waldboden leading-relaxed italic mb-4">
              {q.text}
            </p>

            {/* Autor */}
            <div className="border-t border-sand-200 pt-3">
              <p className="text-xs font-semibold text-waldboden">— {q.author}</p>
              <p className="text-[10px] text-stein/50">{q.org}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Scroll dots */}
      <div className="flex justify-center gap-1.5 mt-3">
        {QUOTES.map((_, i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-stein/20"
          />
        ))}
      </div>
    </motion.div>
  );
}
