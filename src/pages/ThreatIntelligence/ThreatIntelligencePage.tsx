import { useMemo, useState } from 'react';
import { Copy, Search } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  DetailDrawer,
  KpiCard,
  PageHeader,
  Panel,
  SegmentedTabs,
} from '../../components/shared/UI';
import type { ThreatIndicator } from '../../types';

export function ThreatIntelligencePage() {
  const { toast, navigate } = useApp();
  const indicators = blackevilApi.getIndicators();
  const [typeFilter, setTypeFilter] = useState<'All' | 'IPv4' | 'Domain' | 'SHA-256'>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ThreatIndicator | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return indicators.filter((i) => {
      if (typeFilter !== 'All' && i.type !== typeFilter) return false;
      if (!q) return true;
      return (
        i.value.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.mitreId.toLowerCase().includes(q)
      );
    });
  }, [indicators, typeFilter, query]);

  const copyValue = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    toast('Indicator copied to clipboard.', 'success');
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Intelligence · Simulated Feeds"
        title="Global Threat Intelligence"
        description="Explore malicious IP indicators, suspicious domains, and dropper SHA-256 hashes mapped to MITRE ATT&CK techniques. Simulated feed data is used unless an external feed is configured."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Tracked Indicators" value={indicators.length} meta="Simulated exchange feeds" />
        <KpiCard label="Malicious IPs" value={indicators.filter((i) => i.type === 'IPv4' && i.reputation === 'Malicious').length} meta="Active block candidates" accent="crimson" />
        <KpiCard label="Suspicious Domains" value={indicators.filter((i) => i.type === 'Domain').length} meta="Staging & DNS sinks" accent="magenta" />
        <KpiCard label="Malware File Hashes" value={indicators.filter((i) => i.type === 'SHA-256').length} meta="Verified sample digests" accent="warning" />
      </div>

      <Panel>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-4">
          <SegmentedTabs
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { id: 'All', label: 'All Types', count: indicators.length },
              { id: 'IPv4', label: 'IPv4' },
              { id: 'Domain', label: 'Domains' },
              { id: 'SHA-256', label: 'Hashes' },
            ]}
          />
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search IP, domain, hash, or category..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Indicator</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Reputation</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">MITRE</th>
                <th className="py-2.5 pr-4">Feed</th>
                <th className="py-2.5 text-right">Last Seen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {visible.map((ioc) => (
                <tr
                  key={ioc.id}
                  onClick={() => setSelected(ioc)}
                  className="hover:bg-[var(--bg-card-hover)] cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4 font-mono text-[var(--text-primary)] max-w-[260px] truncate">
                    {ioc.value}
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-muted)] whitespace-nowrap">{ioc.type}</td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span className={ioc.reputation === 'Malicious' ? 'text-[#FF3355] font-medium' : 'text-[#F59E0B] font-medium'}>
                      {ioc.reputation} ({ioc.score})
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)] whitespace-nowrap">{ioc.category}</td>
                  <td className="py-3 pr-4 font-mono text-[#D946EF] whitespace-nowrap">{ioc.mitreId}</td>
                  <td className="py-3 pr-4 text-[var(--text-muted)] whitespace-nowrap">{ioc.feed}</td>
                  <td className="py-3 text-right font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                    {ioc.lastSeen}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.category || ''}
        subtitle={selected ? `${selected.id} · ${selected.type} · Score ${selected.score}/100` : ''}
      >
        {selected && (
          <>
            <div className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <code className="text-xs font-mono text-[var(--text-primary)] break-all">{selected.value}</code>
              <button
                type="button"
                onClick={() => copyValue(selected.value)}
                className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                aria-label="Copy indicator value"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{selected.context}</p>
            <div className="divide-y divide-[var(--border-subtle)] text-xs border-y border-[var(--border-subtle)]">
              {[
                ['Reputation', `${selected.reputation} (${selected.score}/100)`],
                ['Threat Feed', selected.feed],
                ['First Seen', selected.firstSeen],
                ['Last Seen', selected.lastSeen],
                ['MITRE ATT&CK', selected.mitreId],
                ['Related Incidents', selected.relatedIncidents.join(', ')],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)]">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <ActionButton variant="primary" onClick={() => navigate('threat-hunting')}>
                Hunt Indicator
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => navigate('intelligence-graph')}>
                View in Graph
              </ActionButton>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}
