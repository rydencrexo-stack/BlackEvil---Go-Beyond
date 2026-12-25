import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { BlackevilLogo } from '../shared/BlackevilLogo';
import { GlassClickEffect } from '../shared/GlassClickEffect';
import { MobileBottomDock, type MobileSheetKey } from './MobileBottomDock';
import { NAV_GROUPS, NAV_ITEMS, getNavItem } from './navigation';
import { GlobalSearchModal } from './GlobalSearchModal';
import { ToastStack } from './ToastStack';
import { cn, severityTextClass } from '../../utils/cn';
import type { NavGroup } from '../../types';

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    route,
    navigate,
    user,
    signOut,
    theme,
    toggleTheme,
    detections,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationRead,
    setSearchOpen,
    mobileNavOpen,
    setMobileNavOpen,
    toast,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [sidebarProfileOpen, setSidebarProfileOpen] = useState(false);
  const [accountFlyoutOpen, setAccountFlyoutOpen] = useState(false);
  const [helpFlyoutOpen, setHelpFlyoutOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<MobileSheetKey | null>(null);

  const activeItem = getNavItem(route);
  const criticalCount = detections.filter((d) => d.severity === 'Critical' && d.status !== 'Resolved').length;
  const initials = (user?.name || 'NR')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const [expandedGroups, setExpandedGroups] = useState<Record<NavGroup, boolean>>({
    Overview: true,
    Detection: true,
    Intelligence: true,
    Investigation: false,
    Defence: false,
    System: false,
  });

  useEffect(() => {
    setExpandedGroups((prev) => (prev[activeItem.group] ? prev : { ...prev, [activeItem.group]: true }));
  }, [activeItem.group]);

  const notifRef = useRef<HTMLDivElement>(null);
  const sidebarProfileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (sidebarProfileRef.current && !sidebarProfileRef.current.contains(e.target as Node)) {
        setSidebarProfileOpen(false);
        setAccountFlyoutOpen(false);
        setHelpFlyoutOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const toggleGroup = (group: NavGroup) => {
    setExpandedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)]">
      {/* Brand header */}
      <div className="h-12 px-3.5 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
        <button
          type="button"
          onClick={() => navigate('command-centre')}
          className="cursor-pointer text-left"
        >
          <BlackevilLogo />
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Clean flat ChatGPT-inspired navigation list (no boxy pills/circles) */}
      <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          const isOpen = expandedGroups[group];
          const hasActive = items.some((i) => i.id === route);
          return (
            <div key={group}>
              <button
                type="button"
                onClick={() => toggleGroup(group)}
                aria-expanded={isOpen}
                className={cn(
                  'w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer rounded-md',
                  hasActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                <span>{group}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 0 : -90 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex opacity-65"
                >
                  <ChevronDown className="w-3 h-3" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-0.5 space-y-0.5">
                      {items.map((item) => {
                        const Icon = item.icon;
                        const active = route === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigate(item.id)}
                            className={cn(
                              'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer whitespace-nowrap',
                              active
                                ? 'bg-[var(--text-primary)]/[0.08] text-[var(--text-primary)] font-medium'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--text-primary)]/[0.04]',
                            )}
                          >
                            <Icon
                              className={cn(
                                'w-4 h-4 shrink-0',
                                active ? 'text-[#E11D48]' : 'text-[var(--text-muted)]',
                              )}
                            />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* ChatGPT-style clickable profile section at bottom of sidebar */}
      <div className="relative p-2 border-t border-[var(--border-subtle)] shrink-0" ref={sidebarProfileRef}>
        <AnimatePresence>
          {sidebarProfileOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-full left-2 right-2 mb-2 bg-[var(--bg-secondary)] border border-[var(--border-strong)] rounded-2xl p-1.5 shadow-2xl z-50"
            >
              {/* Top account row with nested account switcher flyout */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountFlyoutOpen((v) => !v);
                    setHelpFlyoutOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--text-primary)]/[0.07] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#10B981] text-[#052e16] text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <div className="min-w-0 text-left">
                      <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {user?.name || 'SOC Analyst'}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">
                        Enterprise SOC
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </button>

                <AnimatePresence>
                  {accountFlyoutOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: -6, scale: 0.97 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -4, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      className="hidden lg:block absolute left-full bottom-0 ml-2 w-60 bg-[var(--bg-secondary)] border border-[var(--border-strong)] rounded-2xl p-1.5 shadow-2xl z-50"
                    >
                      <div className="px-2.5 py-1.5 text-[11px] text-[var(--text-muted)] truncate border-b border-[var(--border-subtle)] mb-1">
                        {user?.email}
                      </div>
                      <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[var(--text-primary)]/[0.05]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-[#10B981] text-[#052e16] text-[10px] font-bold flex items-center justify-center shrink-0">
                            {initials}
                          </span>
                          <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                            SOC Workspace
                          </span>
                        </div>
                        <Check className="w-3.5 h-3.5 text-[var(--text-primary)] shrink-0" />
                      </div>
                      <div className="my-1 border-t border-[var(--border-subtle)]" />
                      <button
                        type="button"
                        onClick={() => {
                          setSidebarProfileOpen(false);
                          setAccountFlyoutOpen(false);
                          signOut();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Switch account
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="my-1 border-t border-[var(--border-subtle)]" />

              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  toast(`Switched to ${theme === 'dark' ? 'light' : 'dark'} theme.`, 'info');
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{theme === 'dark' ? 'Light appearance' : 'Dark appearance'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate('settings');
                  setSidebarProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>Profile</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate('settings');
                  setSidebarProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>Settings</span>
              </button>

              <div className="my-1 border-t border-[var(--border-subtle)]" />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setHelpFlyoutOpen((v) => !v);
                    setAccountFlyoutOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 shrink-0" />
                    <span>Help</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                </button>
                <AnimatePresence>
                  {helpFlyoutOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: -6, scale: 0.97 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -4, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      className="hidden lg:block absolute left-full bottom-0 ml-2 w-52 bg-[var(--bg-secondary)] border border-[var(--border-strong)] rounded-2xl p-1.5 shadow-2xl z-50"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(true);
                          setSidebarProfileOpen(false);
                          setHelpFlyoutOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Quick Search (⌘K)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigate('data-pipeline');
                          setSidebarProfileOpen(false);
                          setHelpFlyoutOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/[0.07] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        API Integration Guide
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSidebarProfileOpen(false);
                  signOut();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:bg-[#E11D48]/15 hover:text-[#FF3355] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Log out</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            setSidebarProfileOpen((v) => !v);
            setAccountFlyoutOpen(false);
            setHelpFlyoutOpen(false);
          }}
          className={cn(
            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors cursor-pointer',
            sidebarProfileOpen
              ? 'bg-[var(--text-primary)]/[0.08]'
              : 'hover:bg-[var(--text-primary)]/[0.05]',
          )}
        >
          <span className="w-8 h-8 rounded-full bg-[#10B981] text-[#052e16] text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </span>
          <div className="min-w-0 text-left flex-1">
            <div className="text-[13px] font-medium text-[var(--text-primary)] truncate leading-tight">
              {user?.name || 'SOC Analyst'}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] truncate leading-tight mt-0.5">
              {user?.role || 'Threat Hunter'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen soc-ambient-canvas text-[var(--text-primary)]">
      {/* Truly fixed desktop sidebar locked top-to-bottom */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-[248px]">
        {sidebarContent}
      </aside>

      {/* Mobile full slide-over drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[264px] lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Fixed Top Navbar — shows only the main page name */}
      <header className="fixed top-0 right-0 left-0 lg:left-[248px] z-30 h-12 px-2.5 lg:px-3.5 bg-[var(--bg-secondary)]/85 backdrop-blur-2xl border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer shrink-0"
            aria-label="Open full navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-display font-bold text-[15px] tracking-tight text-[var(--text-primary)] truncate">
            {activeItem.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('threat-detection')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-btn border-[#E11D48]/35 text-[#FF3355] text-xs font-semibold cursor-pointer whitespace-nowrap"
            title="Jump to critical detections"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">{criticalCount}</span>
            <span className="hidden md:inline font-medium">Critical</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-btn text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Search</span>
            <span className="hidden md:inline font-mono text-[10px] opacity-65">⌘K</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-lg glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-1.5 rounded-lg glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#E11D48] text-white font-mono text-[9.5px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-1.5 w-[300px] sm:w-[340px] glass-bar rounded-2xl overflow-hidden z-50"
                >
                  <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Notifications ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-[#E11D48] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto divide-y divide-[var(--border-subtle)]">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          navigate(n.targetRoute);
                          setNotifOpen(false);
                        }}
                        className={cn(
                          'w-full px-3.5 py-2.5 text-left hover:bg-[var(--bg-elevated)]/70 transition-colors cursor-pointer',
                          !n.read && 'bg-[#E11D48]/[0.06]',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className={cn('font-semibold', severityTextClass(n.severity))}>
                            {n.severity}
                          </span>
                          <span className="font-mono text-[var(--text-muted)]">{n.timestamp}</span>
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-[var(--text-primary)]">
                          {n.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--text-muted)] line-clamp-2">
                          {n.message}
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main viewport offset for fixed sidebar & fixed top navbar */}
      <div className="lg:pl-[248px] pt-12 min-h-screen flex flex-col">
        <main className="flex-1 w-full px-2.5 lg:px-3 pt-2.5 pb-24 lg:pb-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Unique animated curved tempered glass mobile dock */}
      <MobileBottomDock
        route={route}
        activeGroup={activeItem.group}
        criticalCount={criticalCount}
        mobileSheet={mobileSheet}
        setMobileSheet={setMobileSheet}
        navigate={navigate}
      />

      <GlassClickEffect />
      <GlobalSearchModal />
      <ToastStack />
    </div>
  );
}
