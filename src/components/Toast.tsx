import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Toast: React.FC = () => {
  const { toastMessage, showToast } = useMarketplace();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 right-6 z-50 max-w-md bg-zinc-900 text-zinc-100 px-4 py-3.5 rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-3 ring-1 ring-white/10"
          id="global-toast-notification"
        >
          <div className="p-1 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <p className="text-xs font-semibold leading-snug flex-1 text-zinc-200">{toastMessage}</p>
          <button
            onClick={() => showToast('')}
            className="text-zinc-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-zinc-800"
            aria-label="Dismiss toast"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
