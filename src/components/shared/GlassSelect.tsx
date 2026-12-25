import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface GlassOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  value: string;
  onChange: (next: string) => void;
  options: (string | GlassOption)[];
  prefix?: string;
  ariaLabel?: string;
  className?: string;
  align?: 'left' | 'right';
}

export function GlassSelect({
  value,
  onChange,
  options,
  prefix,
  ariaLabel,
  className,
  align = 'right',
}: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const normalized: GlassOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt,
  );
  const selected = normalized.find((o) => o.value === value) ?? normalized[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'glass-btn w-full inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-primary)] whitespace-nowrap cursor-pointer',
          open && 'border-[#E11D48]/60 bg-[#E11D48]/10',
        )}
      >
        <span className="truncate">
          {prefix && <span className="text-[var(--text-muted)] mr-1">{prefix}:</span>}
          {selected?.label}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex shrink-0 text-[var(--text-muted)]"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute top-full mt-1.5 z-50 min-w-[170px] max-h-[240px] overflow-y-auto glass-bar rounded-2xl p-1',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {normalized.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl text-xs text-left transition-colors cursor-pointer',
                    active
                      ? 'bg-[#E11D48]/18 text-[var(--text-primary)] font-semibold border border-[#E11D48]/30'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/70 border border-transparent',
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#FF3355] shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
