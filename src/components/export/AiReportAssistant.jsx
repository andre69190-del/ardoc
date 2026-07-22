import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, Copy, Check, Cpu, FileDown } from 'lucide-react';
import { isAiAvailable, getAiStatus, generateReportDraft } from '../../lib/aiAssistant';
import { useI18n } from '../../i18n/i18n';
import { useToast } from '../../context/ToastContext';

/**
 * AiReportAssistant – erzeugt einen Grabungsbericht-Entwurf mit der
 * Chrome Built-in AI (Gemini Nano), komplett on-device. Wird nur angezeigt,
 * wenn der Browser die Prompt-API unterstützt (sonst dezenter Hinweis).
 */
export default function AiReportAssistant({ finds }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const supported = isAiAvailable();
  const [status, setStatus] = useState(supported ? 'checking' : 'unavailable');
  const [busy, setBusy] = useState(false);
  const [dlPct, setDlPct] = useState(0);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (supported) getAiStatus().then((s) => { if (active) setStatus(s); });
    return () => { active = false; };
  }, [supported]);

  const run = useCallback(async () => {
    setBusy(true); setText(''); setDlPct(0);
    try {
      const draft = await generateReportDraft(finds || [], lang, setDlPct);
      setText(draft);
    } catch (err) {
      console.error('[ARDOC] AI report:', err);
      toast.error(t('ai.failed'));
    } finally {
      setBusy(false);
    }
  }, [finds, lang, t, toast]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  };

  const exportPdf = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const margin = 18, pageW = doc.internal.pageSize.getWidth(), pageH = doc.internal.pageSize.getHeight();
      doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(61, 43, 31);
      doc.text(t('ai.title'), margin, 22);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(40, 40, 40);
      const lines = doc.splitTextToSize(text, pageW - 2 * margin);
      let y = 32;
      for (const line of lines) {
        if (y > pageH - margin) { doc.addPage(); y = margin; }
        doc.text(line, margin, y); y += 6;
      }
      doc.setFontSize(8); doc.setTextColor(120, 120, 120);
      doc.text(t('ai.disclaimer'), margin, pageH - 10);
      doc.save(`ardoc-ki-bericht-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('[ARDOC] AI report PDF:', err);
      toast.error(t('ai.failed'));
    }
  };

  // Nicht unterstützt: dezenter, ehrlicher Hinweis (statt leerer Karte)
  if (status === 'unavailable') {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5 mt-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-stein/10 flex items-center justify-center">
            <Sparkles size={20} className="text-stein/50" strokeWidth={1.5} />
          </div>
          <h3 className="font-serif text-lg text-waldboden">{t('ai.title')}</h3>
        </div>
        <p className="text-xs text-stein/55 leading-relaxed">{t('ai.unsupported')}</p>
      </motion.div>
    );
  }

  const hasFinds = (finds?.length || 0) > 0;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5 mt-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center">
          <Sparkles size={20} className="text-bernstein" strokeWidth={1.5} />
        </div>
        <div className="flex-1">
          <h3 className="font-serif text-lg text-waldboden">{t('ai.title')}</h3>
          <p className="text-[11px] text-stein/50 flex items-center gap-1"><Cpu size={11} /> {t('ai.onDevice')}</p>
        </div>
      </div>
      <p className="text-xs text-stein/60 mb-3 leading-relaxed">{t('ai.desc')}</p>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={run}
        disabled={busy || !hasFinds}
        className="btn-primary flex items-center gap-2 disabled:opacity-50"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {busy
          ? (dlPct > 0 && dlPct < 100 ? `${t('ai.downloading')} ${dlPct}%` : t('ai.generating'))
          : t('ai.generate')}
      </motion.button>
      {!hasFinds && <p className="text-[11px] text-stein/45 mt-2">{t('ai.noFinds')}</p>}
      {status === 'downloadable' && !busy && (
        <p className="text-[11px] text-stein/45 mt-2">{t('ai.firstDownload')}</p>
      )}

      {text && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-stein/55 uppercase tracking-wider">{t('ai.draft')}</span>
            <div className="flex items-center gap-3">
              <button onClick={exportPdf} className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700">
                <FileDown size={13} /> {t('ai.pdf')}
              </button>
              <button onClick={copy} className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-700">
                {copied ? <><Check size={13} /> {t('ai.copied')}</> : <><Copy size={13} /> {t('ai.copy')}</>}
              </button>
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            className="input w-full resize-y text-sm leading-relaxed"
          />
          <p className="text-[11px] text-stein/40 mt-1.5">{t('ai.disclaimer')}</p>
        </div>
      )}
    </motion.div>
  );
}
