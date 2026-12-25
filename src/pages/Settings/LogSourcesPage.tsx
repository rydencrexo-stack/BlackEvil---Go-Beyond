import { useState } from 'react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ActionButton, KpiCard, PageHeader, Panel } from '../../components/shared/UI';
import { formatNumber } from '../../utils/cn';

export function LogSourcesPage() {
  const { toast } = useApp();
  const [sources, setSources] = useState(blackevilApi.getLogSources());

  const toggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Paused' ? 'Connected' : 'Paused' } : s,
      ),
    );
    toast(`Updated simulated log collector ${id}.`, 'info');
  };

  const totalEpm = sources
    .filter((s) => s.status !== 'Paused')
    .reduce((acc, s) => acc + s.eventsPerMin, 0);

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="System · Simulated Ingestion Connectors"
        title="Log Sources"
        description="Manage simulated identity, endpoint, directory, cloud, database, firewall, DNS, and honeypot telemetry connectors."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Total Connectors" value={sources.length} meta="8 simulated feeds" />
        <KpiCard label="Connected" value={sources.filter((s) => s.status === 'Connected').length} meta="Healthy stream" accent="success" />
        <KpiCard label="Delayed / Paused" value={sources.filter((s) => s.status !== 'Connected').length} meta="Check ingest lag" accent="warning" />
        <KpiCard label="Simulated Throughput" value={`${formatNumber(totalEpm)}/m`} meta="Events per minute" accent="magenta" />
      </div>

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Connector</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Format</th>
                <th className="py-2.5 pr-4">Rate (epm)</th>
                <th className="py-2.5 pr-4">Retention</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {sources.map((src) => (
                <tr key={src.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[var(--text-primary)]">{src.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{src.vendor} · Last {src.lastIngest}</div>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{src.category}</td>
                  <td className="py-3 pr-4 font-mono text-[var(--text-muted)]">{src.format}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-[var(--text-primary)]">{formatNumber(src.eventsPerMin)}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-[var(--text-muted)]">{src.retentionDays}d</td>
                  <td className="py-3 pr-4">
                    <span className={src.status === 'Connected' ? 'text-[#22C55E]' : src.status === 'Delayed' ? 'text-[#F59E0B]' : 'text-[var(--text-muted)]'}>
                      {src.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <ActionButton variant="secondary" className="px-3 py-1" onClick={() => toggleSource(src.id)}>
                      {src.status === 'Paused' ? 'Resume' : 'Pause'}
                    </ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
