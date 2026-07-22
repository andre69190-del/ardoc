import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import FeedbackForm from './FeedbackForm';

export default function FeedbackBanner() {
  return (
    <div className="space-y-3">
      <FeedbackForm />

      {/* Credits */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-center gap-2 pt-1"
      >
        <Heart size={14} className="text-terracotta/50" />
        <p className="text-xs text-stein/40">
          Gebaut von <span className="font-semibold text-stein/60">Maßbots Walldorf</span> — FLL 2025/26 UNEARTHED
        </p>
      </motion.div>
    </div>
  );
}
