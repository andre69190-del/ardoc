import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, CheckCircle2, Bug, Lightbulb, HelpCircle, MoreHorizontal } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  { id: 'bug', label: 'Fehler', icon: Bug },
  { id: 'idea', label: 'Idee', icon: Lightbulb },
  { id: 'question', label: 'Frage', icon: HelpCircle },
  { id: 'other', label: 'Sonstiges', icon: MoreHorizontal },
];

const APP_VERSION = '1.0';

export default function FeedbackForm() {
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  const [category, setCategory] = useState('bug');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      showError('Bitte beschreibe dein Anliegen etwas genauer.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('feedback').insert({
        user_id: user?.id ?? null,
        category,
        message: trimmed,
        email: email.trim() || null,
        app_version: APP_VERSION,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      });

      if (error) throw error;

      setDone(true);
      setMessage('');
      success('Danke! Deine Meldung ist angekommen.');
    } catch (err) {
      console.error('[ARDOC] Feedback error:', err);
      showError('Senden fehlgeschlagen. Bitte später erneut versuchen.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <MessageSquare size={20} className="text-terracotta" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-serif text-lg text-waldboden">Fehler melden & Feedback</h3>
          <p className="text-xs text-stein/50">Bugs gefunden oder eine Idee? Sag es uns direkt.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center gap-3 py-6"
          >
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle2 size={26} className="text-success" />
            </div>
            <div>
              <p className="text-sm font-semibold text-waldboden">Vielen Dank!</p>
              <p className="text-xs text-stein/60 mt-1 max-w-xs">
                Deine Meldung wurde gespeichert. Wir schauen sie uns an.
              </p>
            </div>
            <button
              onClick={() => setDone(false)}
              className="text-xs font-medium text-terracotta hover:text-terracotta-700 transition-colors"
            >
              Weitere Meldung senden
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* Kategorie */}
            <div>
              <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-2">
                Art der Meldung
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CATEGORIES.map(({ id, label, icon: Icon }) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setCategory(id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border-2 text-sm transition-all ${
                      category === id
                        ? 'border-terracotta bg-terracotta/5 text-terracotta font-semibold'
                        : 'border-sand-100 hover:border-sand-200 text-stein/60'
                    }`}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Nachricht */}
            <div>
              <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
                Beschreibung
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                required
                placeholder="Was ist passiert? Was hast du erwartet? Je mehr Details, desto besser."
                className="input w-full resize-none"
              />
            </div>

            {/* E-Mail (optional) */}
            <div>
              <label className="block text-xs font-semibold text-stein/60 uppercase tracking-wider mb-1.5">
                E-Mail für Rückfragen <span className="normal-case text-stein/40">(optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dein@email.de"
                className="input w-full"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send size={15} />
              {submitting ? 'Wird gesendet...' : 'Meldung senden'}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
