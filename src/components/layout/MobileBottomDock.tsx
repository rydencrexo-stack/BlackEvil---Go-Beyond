import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Crosshair,
  Globe,
  Home,
  LayoutGrid,
  ShieldAlert,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from './navigation';
import { cn } from '../../utils/cn';
import type { NavGroup, RouteId } from '../../types';

export type MobileSheetKey = 'Detection' | 'Intelligence' | 'Investigation' | 'More';

interface MobileBottomDockProps {
  route: RouteId;
  activeGroup: NavGroup;
  criticalCount: number;
  mobileSheet: MobileSheetKey | null;
  setMobileSheet: React.Dispatch<React.SetStateAction<MobileSheetKey | null>>;
  navigate: (next: RouteId) => void;
}

const LEFT_TABS: { key: MobileSheetKey; label: string; group: NavGroup; icon: typeof ShieldAlert }[] = [
  { key: 'Detection', label: 'Detect', group: 'Detection', icon: ShieldAlert },
  { key: 'Intelligence', label: 'Intel', group: 'Intelligence', icon: Globe },
];

const RIGHT_TABS: { key: MobileSheetKey; label: string; groups: NavGroup[]; icon: typeof Crosshair }[] = [
  { key: 'Investigation', label: 'Cases', groups: ['Investigation'], icon: Crosshair },
  { key: 'More', label: 'More', groups: ['Defence', 'Overview', 'System'], icon: LayoutGrid },
];

export function MobileBottomDock({
  route,
  activeGroup,
  criticalCount,
  mobileSheet,
  setMobileSheet,
  navigate,
}: MobileBottomDockProps) {
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setMobileSheet(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [setMobileSheet]);

  const sheetGroups: NavGroup[] =
    mobileSheet === 'More'
      ? ['Defence', 'Overview', 'System']
      : mobileSheet
        ? [mobileSheet]
        : [];

  const isHome = route === 'command-centre' && !mobileSheet;

  const renderDockButton = (
    key: MobileSheetKey,
    label: string,
    Icon: typeof ShieldAlert,
    isActive: boolean,
    badge?: number,
  ) => {
    const isExpanded = mobileSheet === key;
    const highlighted = isExpanded || (isActive && !mobileSheet);

    const iconMotion =
      key === 'Intelligence'
        ? highlighted
          ? { rotate: 360 }
          : { rotate: 0 }
        : key === 'Investigation'
          ? highlighted
            ? { rotate: 90, scale: 1.08 }
            : { rotate: 0, scale: 1 }
          : key === 'More'
            ? highlighted
              ? { rotate: 45, scale: 1.08 }
              : { rotate: 0, scale: 1 }
            : highlighted
              ? { y: -2, scale: 1.1 }
              : { y: 0, scale: 1 };

    const iconTransition =
      key === 'Intelligence' && highlighted
        ? { duration: 10, repeat: Infinity, ease: 'linear' as const }
        : { type: 'spring' as const, stiffness: 420, damping: 24 };

    return (
      <motion.button
        key={key}
        type="button"
        whileTap={{ scale: 0.88 }}
        onClick={() => setMobileSheet((cur) => (cur === key ? null : key))}
        aria-expanded={isExpanded}
        className={cn(
          'relative flex flex-col items-center justify-center gap-0.5 w-[60px] h-[48px] rounded-2xl cursor-pointer transition-colors select-none',
          highlighted ? 'text-[#FF3355]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
        )}
      >
        {highlighted && (
          <motion.span
            layoutId="dockActiveCapsule"
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#E11D48]/22 to-[#D946EF]/10 border border-[#E11D48]/35"
          />
        )}

        <span className="relative z-10 inline-flex items-center justify-center">
          <motion.span animate={iconMotion} transition={iconTransition} className="inline-flex">
            <Icon className="w-[18px] h-[18px]" strokeWidth={highlighted ? 2.2 : 1.75} />
          </motion.span>
          {typeof badge === 'number' && badge > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#E11D48] text-white font-mono text-[8.5px] font-bold flex items-center justify-center tabular-nums shadow">
              {badge}
            </span>
          )}
        </span>

        <span className="relative z-10 text-[10px] font-medium tracking-wide leading-none">
          {label}
        </span>

        {highlighted && (
          <motion.span
            layoutId="dockActiveDot"
            transition={{ type: 'spring', stiffness: 460, damping: 30 }}
            className="relative z-10 mt-0.5 w-3 h-[2px] rounded-full bg-gradient-to-r from-[#FF3355] to-[#D946EF]"
          />
        )}
      </motion.button>
    );
  };

  return (
    <div
      ref={dockRef}
      className="lg:hidden fixed bottom-3 left-3 right-3 z-40 flex flex-col items-center gap-2.5 pointer-events-none"
    >
      {/* Animated frosted-glass subsections drawer */}
      <AnimatePresence>
        {mobileSheet && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="pointer-events-auto w-full max-w-[360px] glass-bar rounded-3xl p-2.5 overflow-hidden"
          >
            <div className="flex items-center justify-between px-2.5 pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-3.5 rounded-full bg-gradient-to-b from-[#FF3355] to-[#D946EF]" />
                <span className="text-xs font-display font-semibold tracking-wide text-[var(--text-primary)]">
                  {mobileSheet === 'More' ? 'Explore Modules' : mobileSheet}
                </span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85, rotate: 90 }}
                onClick={() => setMobileSheet(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--text-primary)]/[0.08] cursor-pointer"
                aria-label="Close subsections"
              >
                <X className="w-3.5 h-3.5" />
              </motion.button>
            </div>

            <div className="mt-2 max-h-[270px] overflow-y-auto space-y-2 pr-0.5">
              {sheetGroups.map((grp) => (
                <div key={grp}>
                  {sheetGroups.length > 1 && (
                    <div className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-[var(--text-muted)]">
                      {grp}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-1">
                    {NAV_ITEMS.filter((i) => i.group === grp).map((item, idx) => {
                      const Icon = item.icon;
                      const active = route === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: Math.min(idx * 0.025, 0.16),
                            type: 'spring',
                            stiffness: 420,
                            damping: 30,
                          }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            navigate(item.id);
                            setMobileSheet(null);
                          }}
                          className={cn(
                            'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs text-left transition-colors cursor-pointer',
                            active
                              ? 'bg-gradient-to-r from-[#E11D48]/22 to-[#D946EF]/12 text-[var(--text-primary)] font-semibold border border-[#E11D48]/35'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.06] border border-transparent',
                          )}
                        >
                          <Icon
                            className={cn(
                              'w-4 h-4 shrink-0',
                              active ? 'text-[#FF3355]' : 'text-[var(--text-muted)]',
                            )}
                          />
                          <span className="flex-1 truncate">{item.label}</span>
                          {active && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3355] shrink-0" />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Curved tempered glass bottom dock */}
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto relative w-full max-w-[360px] h-[64px] glass-bar rounded-[28px] px-2.5 flex items-center justify-between"
      >
        {/* Subtle top specular glass gleam */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />

        <div className="flex items-center gap-1">
          {LEFT_TABS.map((t) =>
            renderDockButton(
              t.key,
              t.label,
              t.icon,
              activeGroup === t.group,
              t.key === 'Detection' ? criticalCount : undefined,
            ),
          )}
        </div>

        {/* Signature floating center Home button with rotating conic rim */}
        <div className="relative -mt-5 flex flex-col items-center">
          <div className="relative p-[2px] rounded-full overflow-hidden shadow-[0_8px_22px_-6px_rgba(225,29,72,0.52)]">
            <motion.span
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-[-35%] bg-[conic-gradient(from_0deg,#E11D48,#D946EF,#FF3355,#1f2028,#E11D48)]"
            />
            <motion.button
              type="button"
              whileHover={{ scale: 1.07, y: -1.5 }}
              whileTap={{ scale: 0.9, y: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              onClick={() => {
                navigate('command-centre');
                setMobileSheet(null);
              }}
              aria-label="Go to Command Centre Home"
              className={cn(
                'relative w-[46px] h-[46px] rounded-full flex items-center justify-center cursor-pointer transition-colors overflow-hidden',
                isHome
                  ? 'bg-gradient-to-br from-[#FF3355] via-[#E11D48] to-[#B0124F] text-white'
                  : 'bg-[#15161D] text-[#F8FAFC] hover:bg-[#1e202b]',
              )}
            >
              {/* Inner glass dome highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 left-2 right-2 h-2.5 rounded-full bg-gradient-to-b from-white/35 to-transparent"
              />
              <motion.span
                animate={isHome ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={
                  isHome ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } : undefined
                }
                className="relative z-10 inline-flex"
              >
                <Home className="w-[19px] h-[19px]" strokeWidth={2.2} />
              </motion.span>
            </motion.button>
          </div>
          <span
            className={cn(
              'mt-0.5 text-[9.5px] font-semibold tracking-wider leading-none',
              isHome ? 'text-[#FF3355]' : 'text-[var(--text-muted)]',
            )}
          >
            Home
          </span>
        </div>

        <div className="flex items-center gap-1">
          {RIGHT_TABS.map((t) =>
            renderDockButton(
              t.key,
              t.label,
              t.icon,
              t.groups.includes(activeGroup) && route !== 'command-centre',
            ),
          )}
        </div>
      </nav>
    </div>
  );
}
