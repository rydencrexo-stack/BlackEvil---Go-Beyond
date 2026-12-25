import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';

export function ToastStack() {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className={cn(
              'pointer-events-auto flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-xs bg-[var(--bg-secondary)]',
              t.tone === 'success'
                ? 'border-[#22C55E]/40 text-[var(--text-primary)]'
                : t.tone === 'warning'
                  ? 'border-[#F59E0B]/40 text-[var(--text-primary)]'
                  : 'border-[var(--border-strong)] text-[var(--text-primary)]',
            )}
          >
            <span className="leading-relaxed">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
