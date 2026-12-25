import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { blackevilApi } from '../../services/api';
import { NAV_ITEMS } from './navigation';
import type { RouteId } from '../../types';

interface SearchResult {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  route: RouteId;
}

export function GlobalSearchModal() {
  const { searchOpen, setSearchOpen, navigate, setActiveIncidentId } = useApp();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!searchOpen) setQuery('');
  }, [searchOpen]);

  const index = useMemo<SearchResult[]>(() => {
    const pages: SearchResult[] = NAV_ITEMS.map((item) => ({
      id: `page-${item.id}`,
      category: 'Workspace',
      title: item.label,
      subtitle: item.group,
      route: item.id,
    }));
    const incidents: SearchResult[] = blackevilApi.getIncidents().map((inc) => ({
      id: `inc-${inc.id}`,
      category: 'Incident',
      title: `${inc.id} · ${inc.title}`,
      subtitle: `${inc.severity} · ${inc.status}`,
      route: 'incidents',
    }));
    const assets: SearchResult[] = blackevilApi.getAssets().map((ast) => ({
      id: `ast-${ast.id}`,
      category: 'Asset',
      title: ast.name,
      subtitle: `${ast.type} · ${ast.ip}`,
      route: 'attack-surface',
    }));
    const iocs: SearchResult[] = blackevilApi.getIndicators().map((ioc) => ({
      id: `ioc-${ioc.id}`,
      category: 'Indicator',
      title: ioc.value,
      subtitle: `${ioc.type} · ${ioc.category}`,
      route: 'threat-intelligence',
    }));
    const ids: SearchResult[] = blackevilApi.getIdentities().map((idn) => ({
      id: `idn-${idn.id}`,
      category: 'Identity',
      title: idn.name,
      subtitle: `${idn.email} · Risk ${idn.riskScore}`,
      route: 'identity-risk',
    }));
    return [...pages, ...incidents, ...assets, ...iocs, ...ids];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 10);
    return index
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [index, query]);

  if (!searchOpen) return null;

  const handleSelect = (res: SearchResult) => {
    if (res.category === 'Incident') {
      setActiveIncidentId(res.title.split(' · ')[0]);
    }
    navigate(res.route);
    setSearchOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/65 backdrop-blur-[2px]"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        className="w-full max-w-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] rounded-xl overflow-hidden"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, incidents, assets, identities, or IOCs..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="text-[11px] font-mono text-[var(--text-muted)] px-1.5 py-0.5 border border-[var(--border-subtle)] rounded cursor-pointer"
          >
            ESC
          </button>
        </div>
        <div className="max-h-[380px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No matching simulated records found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => handleSelect(res)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {res.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {res.category} · {res.subtitle}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
