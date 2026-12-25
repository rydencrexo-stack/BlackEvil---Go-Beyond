import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn, severityTextClass } from '../../utils/cn';
import type { Severity } from '../../types';
import { AnimatedNumber } from './AnimatedNumber';

export function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'glass-panel rounded-2xl p-3 transition-colors',
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  kicker?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-[var(--border-subtle)]">
      <div className="min-w-0">
        <h1 className="font-display text-xl sm:text-[22px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
          {title}
        </h1>
        <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
          {description}
        </p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-1.5 shrink-0">{actions}</div>}
    </div>
  );
}

function renderAnimatedMetric(raw: string | number) {
  if (typeof raw === 'number') {
    return <AnimatedNumber value={raw} />;
  }
  const trimmed = raw.trim();
  const match = trimmed.match(/^([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!match) return raw;
  const num = Number(match[1].replace(/,/g, ''));
  if (!Number.isFinite(num)) return raw;
  const decimals = match[1].includes('.') ? match[1].split('.')[1].length : 0;
  return <AnimatedNumber value={num} decimals={decimals} suffix={match[2]} />;
}

export function KpiCard({
  label,
  value,
  meta,
  accent,
  onClick,
  className,
}: {
  label: string;
  value: string | number;
  meta: string;
  accent?: 'crimson' | 'magenta' | 'warning' | 'success' | 'default';
  onClick?: () => void;
  className?: string;
}) {
  const accentColor =
    accent === 'crimson'
      ? 'text-[#FF3355]'
      : accent === 'magenta'
        ? 'text-[#E879F9]'
        : accent === 'warning'
          ? 'text-[#FBBF24]'
          : accent === 'success'
            ? 'text-[#4ADE80]'
            : 'text-[var(--text-primary)]';

  const glowRing =
    accent === 'crimson'
      ? 'hover:border-[#E11D48]/60'
      : accent === 'magenta'
        ? 'hover:border-[#D946EF]/60'
        : accent === 'warning'
          ? 'hover:border-[#F59E0B]/60'
          : accent === 'success'
            ? 'hover:border-[#22C55E]/60'
            : 'hover:border-[var(--border-strong)]';

  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'glass-panel text-left rounded-2xl px-3 py-2.5 flex flex-col gap-0.5 transition-all duration-150 min-w-0 h-fit',
        glowRing,
        onClick && 'hover:-translate-y-0.5 cursor-pointer',
        className,
      )}
    >
      <div className="text-[11px] font-medium text-[var(--text-muted)] truncate leading-tight">
        {label}
      </div>
      <div
        className={cn(
          'font-display text-[26px] sm:text-[28px] font-bold tracking-tight tabular-nums leading-[1.15]',
          accentColor,
        )}
      >
        {renderAnimatedMetric(value)}
      </div>
      <div className="text-[10.5px] text-[var(--text-muted)]/85 truncate leading-tight">
        {meta}
      </div>
    </Comp>
  );
}

export function SeverityText({ severity }: { severity: Severity | string }) {
  return (
    <span className={cn('font-semibold text-xs whitespace-nowrap', severityTextClass(severity))}>
      {severity}
    </span>
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-0.5 p-0.5 rounded-xl bg-[var(--bg-elevated)]/80 border border-[var(--border-subtle)] backdrop-blur-md">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              'px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer',
              active
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent',
            )}
          >
            {opt.label}
            {typeof opt.count === 'number' && (
              <span className="ml-1 font-mono tabular-nums opacity-75">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  variant = 'secondary',
  className,
  type = 'button',
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  const styles =
    variant === 'primary'
      ? 'bg-[#E11D48] text-white hover:bg-[#FF3355] border border-[#E11D48]'
      : variant === 'danger'
        ? 'glass-btn text-[#FF3355] border-[#E11D48]/50 hover:bg-[#E11D48]/12'
        : variant === 'ghost'
          ? 'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
          : 'glass-btn text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
        styles,
        className,
      )}
    >
      {children}
    </button>
  );
}

export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-[var(--bg-secondary)]/95 backdrop-blur-2xl border-l border-[var(--border-subtle)] flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="flex items-start justify-between gap-3 p-3.5 border-b border-[var(--border-subtle)]">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)] leading-snug">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)] font-mono">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                aria-label="Close panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-8 px-4 text-center border border-dashed border-[var(--border-subtle)] rounded-2xl">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-3">
          <ActionButton variant="secondary" onClick={onAction}>
            {actionLabel}
          </ActionButton>
        </div>
      )}
    </div>
  );
}
