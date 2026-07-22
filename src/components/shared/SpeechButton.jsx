import { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '../../i18n/i18n';

/**
 * Prüft ob die Web Speech API verfügbar ist.
 */
const SpeechRecognition =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

/** Sicherer Kontext (https oder localhost)? Mikrofon/Spracherkennung braucht das. */
const isSecure =
  typeof window === 'undefined' ||
  window.isSecureContext ||
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

/**
 * Wiederverwendbarer Mikrofon-Button für Speech-to-Text.
 *
 * @param {Function} onResult  – Callback mit erkanntem Text
 * @param {string}   lang      – Sprache (default: 'de-DE')
 * @param {string}   className – Zusätzliche CSS-Klassen
 * @param {boolean}  large     – Größere Variante für Touch
 */
export default function SpeechButton({
  onResult,
  lang = 'de-DE',
  className = '',
  large = false,
}) {
  const { t } = useI18n();
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [message, setMessage] = useState(''); // Fehler-/Hinweis-Text (kurz sichtbar)
  const recognitionRef = useRef(null);
  const msgTimer = useRef(null);

  const supported = !!SpeechRecognition && isSecure;

  // Cleanup bei Unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
      if (msgTimer.current) clearTimeout(msgTimer.current);
    };
  }, []);

  const flashMessage = useCallback((text) => {
    setMessage(text);
    if (msgTimer.current) clearTimeout(msgTimer.current);
    msgTimer.current = setTimeout(() => setMessage(''), 5000);
  }, []);

  const errorText = useCallback((code) => {
    switch (code) {
      case 'not-allowed':
      case 'service-not-allowed':
        return t('speech.err.notAllowed');
      case 'audio-capture':
        return t('speech.err.noMic');
      case 'network':
        return t('speech.err.network');
      case 'no-speech':
        return t('speech.err.noSpeech');
      default:
        return t('speech.err.generic');
    }
  }, [t]);

  const toggle = useCallback(() => {
    // Nicht unterstützt → erklären, warum (statt still nichts zu tun).
    if (!supported) {
      flashMessage(t('speech.unavailable'));
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimText('');
      return;
    }

    let recognition;
    try {
      recognition = new SpeechRecognition();
    } catch {
      flashMessage(t('speech.err.generic'));
      return;
    }
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += transcript;
        else interim += transcript;
      }
      setInterimText(interim);
      if (final) {
        onResult?.(final);
        setInterimText('');
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setInterimText('');
      // Sichtbare, hilfreiche Rückmeldung statt stillem Scheitern.
      flashMessage(errorText(event?.error));
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText('');
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      flashMessage(t('speech.err.generic'));
    }
  }, [supported, isListening, lang, onResult, errorText, flashMessage, t]);

  const sizeClasses = large ? 'w-12 h-12 rounded-xl' : 'w-9 h-9 rounded-lg';
  const iconSize = large ? 22 : 18;

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <motion.button
        type="button"
        onClick={toggle}
        whileTap={{ scale: 0.92 }}
        className={`${sizeClasses} flex items-center justify-center transition-colors ${
          isListening
            ? 'bg-error text-white'
            : supported
            ? 'bg-sand-light hover:bg-sand text-waldboden'
            : 'bg-sand-light/60 text-stein/40' // unverfügbar: gedämpft, aber sichtbar
        }`}
        aria-label={isListening ? t('speech.stop') : supported ? t('speech.start') : t('speech.unavailable')}
        title={isListening ? t('speech.stop') : supported ? t('speech.title') : t('speech.unavailable')}
      >
        {isListening ? (
          <>
            <MicOff size={iconSize} />
            <motion.div
              className="absolute inset-0 rounded-lg border-2 border-error"
              animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0, 0.8] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
          </>
        ) : supported ? (
          <Mic size={iconSize} />
        ) : (
          <MicOff size={iconSize} />
        )}
      </motion.button>

      {/* Interim-Text (live erkannt) */}
      <AnimatePresence>
        {interimText && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute left-full ml-2 top-1/2 -translate-y-1/2 bg-waldboden text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap max-w-[200px] truncate z-20"
          >
            {interimText}…
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fehler-/Hinweis-Meldung */}
      <AnimatePresence>
        {message && !interimText && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            className="absolute left-full ml-2 top-1/2 -translate-y-1/2 bg-error text-white text-xs px-3 py-1.5 rounded-lg w-60 z-20 shadow-lg leading-snug"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Hook-Version für programmatische Nutzung.
 * Liefert true nur, wenn API vorhanden UND der Kontext sicher ist (https/localhost).
 */
export function useSpeechAvailable() {
  return !!SpeechRecognition && isSecure;
}
