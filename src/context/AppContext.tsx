import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  NotificationItem,
  ResponseAction,
  RouteId,
  ThreatDetection,
} from '../types';
import { initialNotifications } from '../data/mockIdentities';
import { initialResponseActions } from '../data/mockIncidents';
import { mockDetections } from '../data/mockThreats';

export interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warning';
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
  mode: 'Demo Session';
}

interface AppContextValue {
  user: AuthUser | null;
  signIn: (email: string, remember: boolean) => void;
  signOut: () => void;
  route: RouteId;
  navigate: (next: RouteId) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (next: 'dark' | 'light') => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  detections: ThreatDetection[];
  updateDetectionStatus: (id: string, status: ThreatDetection['status'], assignedTo?: string) => void;
  responseActions: ResponseAction[];
  updateResponseActionStatus: (id: string, status: ResponseAction['status']) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  activeIncidentId: string;
  setActiveIncidentId: (id: string) => void;
  toast: (message: string, tone?: ToastItem['tone']) => void;
  toasts: ToastItem[];
  dismissToast: (id: number) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const AUTH_STORAGE_KEY = 'blackevil_demo_user';
const THEME_STORAGE_KEY = 'blackevil_theme';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [route, setRoute] = useState<RouteId>('command-centre');
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [detections, setDetections] = useState<ThreatDetection[]>(mockDetections);
  const [responseActions, setResponseActions] = useState<ResponseAction[]>(initialResponseActions);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIncidentId, setActiveIncidentId] = useState('INC-2026-0412');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const signIn = useCallback((email: string, remember: boolean) => {
    const normalized = email.trim() || 'analyst@aegis-meridian.example';
    const nextUser: AuthUser = {
      name: normalized.includes('nadia') ? 'Nadia Rahman' : 'SOC Lead Analyst',
      email: normalized,
      role: 'Principal Threat Hunter',
      mode: 'Demo Session',
    };
    setUser(nextUser);
    setRoute('command-centre');
    if (remember) {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setMobileNavOpen(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const navigate = useCallback((next: RouteId) => {
    setRoute(next);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setTheme = useCallback((next: 'dark' | 'light') => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast('All notifications marked as read.', 'success');
  }, [toast]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const updateDetectionStatus = useCallback(
    (id: string, status: ThreatDetection['status'], assignedTo?: string) => {
      setDetections((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, status, assignedTo: assignedTo ?? d.assignedTo } : d,
        ),
      );
      toast(`Detection ${id} updated to ${status}.`, 'success');
    },
    [toast],
  );

  const updateResponseActionStatus = useCallback(
    (id: string, status: ResponseAction['status']) => {
      setResponseActions((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                status,
                updatedAt: new Date().toISOString().slice(11, 16) + ' UTC',
              }
            : a,
        ),
      );
      toast(`Simulated action ${id}: ${status}.`, status === 'Rejected' ? 'warning' : 'success');
    },
    [toast],
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user,
        signIn,
        signOut,
        route,
        navigate,
        theme,
        toggleTheme,
        setTheme,
        notifications,
        unreadCount,
        markAllNotificationsRead,
        markNotificationRead,
        detections,
        updateDetectionStatus,
        responseActions,
        updateResponseActionStatus,
        searchOpen,
        setSearchOpen,
        activeIncidentId,
        setActiveIncidentId,
        toast,
        toasts,
        dismissToast,
        mobileNavOpen,
        setMobileNavOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
