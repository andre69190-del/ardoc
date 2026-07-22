import { motion } from 'framer-motion';
import { FileText, Download, BookOpen } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * Einstellungen → „Dokumentation": die aktuellen Handbücher als PDF zum
 * Herunterladen/Ansehen. Die PDFs liegen unter public/docs und werden
 * direkt vom Server ausgeliefert.
 */
const DOCS = [
  { file: 'ARDOC_Anleitung_Archaeologen.pdf', key: 'docs.anleitung' },
  { file: 'ARDOC_Funktionshandbuch.pdf', key: 'docs.handbuch' },
  { file: 'ARDOC_Handout_Archaeologen.pdf', key: 'docs.handoutArch' },
  { file: 'ARDOC_Handout_Hochschulen.pdf', key: 'docs.handoutHs' },
  { file: 'ARDOC_Dokumentationsuebersicht.pdf', key: 'docs.uebersicht' },
  { file: 'ARDOC_Wettbewerbsvergleich.pdf', key: 'docs.vergleich' },
];

export default function DocumentationSection() {
  const { t } = useI18n();
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center shrink-0">
          <BookOpen size={20} className="text-info" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-base text-waldboden leading-tight">{t('set.docsTitle')}</h3>
          <p className="text-xs text-stein/60">{t('set.docsDesc')}</p>
        </div>
      </div>

      <div className="mt-3 divide-y divide-sand/50">
        {DOCS.map((d) => (
          <a
            key={d.file}
            href={`/docs/${d.file}`}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 py-2.5 group"
          >
            <FileText size={18} className="text-stein/50 shrink-0" />
            <span className="text-sm text-waldboden flex-1 group-hover:text-terracotta transition-colors">
              {t(d.key)}
            </span>
            <Download size={16} className="text-stein/40 group-hover:text-terracotta transition-colors shrink-0" />
          </a>
        ))}
      </div>
    </motion.div>
  );
}
