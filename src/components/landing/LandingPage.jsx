import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogIn, UserPlus, Play, Mail, Lock, User,
  Loader2, AlertCircle, Eye, EyeOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18n';
import { ArdocLogo } from '../layout/SplashScreen';

/**
 * LandingPage – Eingangsseite mit drei Optionen:
 *  1. Demo starten (ohne Account)
 *  2. Anmelden (E-Mail + Passwort)
 *  3. Registrieren (E-Mail + Passwort + Name)
 */
export default function LandingPage({ onReady }) {
  const { signIn, signUp, startDemo } = useAuth();
  const { t } = useI18n();
  const [tab, setTab] = useState(null); // null | 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleDemo = useCallback(() => {
    startDemo();
    onReady();
  }, [startDemo, onReady]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError(t('t.lp.enterCreds'));
      return;
    }
    if (password.length < 6) {
      setError(t('t.lp.pwShort'));
      return;
    }
    if (tab === 'register' && !name.trim()) {
      setError(t('t.lp.enterName'));
      return;
    }

    setLoading(true);
    try {
      if (tab === 'login') {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password, name.trim());
      }
      onReady();
    } catch (err) {
      console.error('[ARDOC] Auth error:', err);
      if (err.message?.includes('Invalid login')) {
        setError(t('t.lp.invalidLogin'));
      } else if (err.message?.includes('already registered')) {
        setError(t('t.lp.alreadyReg'));
      } else if (err.message?.includes('email_not_confirmed')) {
        setError(t('t.lp.confirmEmail'));
      } else {
        setError(err.message || t('t.lp.genericErr'));
      }
    } finally {
      setLoading(false);
    }
  }, [tab, email, password, name, signIn, signUp, onReady]);

  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto"
      style={{
        background: 'linear-gradient(170deg, #3D2B1F 0%, #5C4330 40%, #3D2B1F 100%)',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Textur-Overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg, transparent, transparent 3px, rgba(247,244,240,0.5) 3px, rgba(247,244,240,0.5) 4px
          )`,
        }}
      />

      <div className="relative z-10 flex flex-col items-center w-full max-w-md px-6 py-8">
        {/* Logo + Name */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <ArdocLogo size={80} />
        </motion.div>

        <motion.h1
          className="font-serif text-kalkstein text-3xl mt-4 tracking-wide"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          ARDOC
        </motion.h1>

        <motion.p
          className="text-sand/50 text-xs mt-1.5 tracking-widest uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          Archaeological Documentation
        </motion.p>

        {/* Divider */}
        <motion.div
          className="w-10 h-px bg-terracotta/40 mt-5 mb-6"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        />

        {/* ── Buttons / Tabs ───────────────────── */}
        <motion.div
          className="w-full space-y-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          {/* Demo Button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleDemo}
            className="w-full py-3.5 px-4 rounded-xl bg-terracotta/90 hover:bg-terracotta
                       text-white font-semibold text-sm flex items-center justify-center gap-2.5
                       transition-colors shadow-lg shadow-terracotta/20"
          >
            <Play size={18} />
            {t('lp.demo')}
            <span className="text-white/60 text-xs font-normal ml-1">{t('lp.demoNote')}</span>
          </motion.button>

          {/* Tab Toggle: Login / Register */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => { setTab(tab === 'login' ? null : 'login'); setError(''); }}
              className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2
                transition-all duration-200 ${
                tab === 'login'
                  ? 'bg-kalkstein/10 text-kalkstein border border-kalkstein/20'
                  : 'text-sand/50 hover:text-sand/70 border border-transparent'
              }`}
            >
              <LogIn size={16} />
              {t('lp.login')}
            </button>
            <button
              onClick={() => { setTab(tab === 'register' ? null : 'register'); setError(''); }}
              className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2
                transition-all duration-200 ${
                tab === 'register'
                  ? 'bg-kalkstein/10 text-kalkstein border border-kalkstein/20'
                  : 'text-sand/50 hover:text-sand/70 border border-transparent'
              }`}
            >
              <UserPlus size={16} />
              {t('lp.register')}
            </button>
          </div>

          {/* ── Form ──────────────────────────── */}
          <AnimatePresence mode="wait">
            {tab && (
              <motion.form
                key={tab}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleSubmit}
                className="overflow-hidden"
              >
                <div className="space-y-3 pt-2">
                  {/* Name (nur Register) */}
                  {tab === 'register' && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative"
                    >
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand/40" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('lp.name')}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/10
                                   text-kalkstein placeholder-sand/30 text-sm
                                   focus:outline-none focus:border-terracotta/50 focus:ring-1 focus:ring-terracotta/30
                                   transition-all"
                        autoComplete="name"
                      />
                    </motion.div>
                  )}

                  {/* Email */}
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand/40" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('lp.email')}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/10
                                 text-kalkstein placeholder-sand/30 text-sm
                                 focus:outline-none focus:border-terracotta/50 focus:ring-1 focus:ring-terracotta/30
                                 transition-all"
                      autoComplete="email"
                    />
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand/40" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('lp.password')}
                      className="w-full pl-10 pr-12 py-3 rounded-xl bg-white/10 border border-white/10
                                 text-kalkstein placeholder-sand/30 text-sm
                                 focus:outline-none focus:border-terracotta/50 focus:ring-1 focus:ring-terracotta/30
                                 transition-all"
                      autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sand/40 hover:text-sand/60 transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Error */}
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-terracotta text-xs flex items-center gap-1.5 px-1"
                    >
                      <AlertCircle size={13} />
                      {error}
                    </motion.p>
                  )}

                  {/* Submit */}
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-bernstein/90 hover:bg-bernstein
                               text-waldboden font-semibold text-sm flex items-center justify-center gap-2
                               transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : tab === 'login' ? (
                      <>
                        <LogIn size={16} />
                        {t('lp.login')}
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} />
                        {t('lp.register')}
                      </>
                    )}
                  </motion.button>

                  {tab === 'register' && (
                    <p className="text-sand/40 text-[11px] text-center leading-relaxed px-2">
                      {t('lp.consent1')}{' '}
                      <a href="/datenschutz" target="_blank" rel="noreferrer" className="underline hover:text-sand/60">
                        {t('lp.privacy')}
                      </a>{t('lp.consent2')}
                    </p>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <motion.p
          className="text-sand/20 text-[10px] mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Team Maßbots · FLL 2025/26 UNEARTHED
          <br />
          <a href="/datenschutz" className="underline text-sand/50 hover:text-sand/70">
            Impressum &amp; Datenschutz
          </a>
        </motion.p>
      </div>
    </motion.div>
  );
}
