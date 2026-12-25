import { useState } from 'react';
import { blackevilApi } from '../../services/api';
import { KpiCard, PageHeader, Panel } from '../../components/shared/UI';

export function DeceptionPage() {
  const honeypots = blackevilApi.getHoneypots();
  const [selectedId, setSelectedId] = useState(honeypots[0].id);
  const active = honeypots.find((h) => h.id === selectedId) ?? honeypots[0];

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Defence · Simulated Deception Mesh"
        title="Deception & Honeypots"
        description="Monitor decoy SSH bastions, database lures, admin traps, and planted AWS canary credentials using simulated interaction logs."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Deployed Decoys" value={honeypots.length} meta="Isolated VLAN lures" />
        <KpiCard label="Triggered Alerts" value={honeypots.filter((h) => h.status === 'Triggered').length} meta="Active probe activity" accent="crimson" />
        <KpiCard label="Interactions (24h)" value={honeypots.reduce((a, h) => a + h.interactions24h, 0)} meta="Simulated events" accent="magenta" />
        <KpiCard label="Canary Keys Armed" value={4} meta="Repo & cloud decoys" accent="success" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-5 p-3">
          <div className="divide-y divide-[var(--border-subtle)]">
            {honeypots.map((hp) => (
              <button
                key={hp.id}
                type="button"
                onClick={() => setSelectedId(hp.id)}
                className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer ${
                  hp.id === active.id ? 'bg-[#E11D48]/10' : 'hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[var(--text-muted)]">{hp.type} · {hp.zone}</span>
                  <span className={hp.status === 'Triggered' ? 'text-[#FF3355] font-medium' : 'text-[#22C55E]'}>
                    {hp.status}
                  </span>
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)]">{hp.name}</div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {hp.interactions24h} hits · Last source <span className="font-mono">{hp.lastSourceIp}</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>

        <Panel className="xl:col-span-7 space-y-4">
          <div className="pb-3 border-b border-[var(--border-subtle)] flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-[var(--text-muted)]">{active.ip} · {active.zone}</div>
              <h2 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">{active.name}</h2>
            </div>
            <span className="text-xs text-[#D946EF] font-medium">{active.threatCategory}</span>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Interaction History (Simulated)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Source IP</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2">Captured Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs font-mono">
                  {active.recentLogs.map((log, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 text-[var(--text-muted)] tabular-nums">{log.timestamp}</td>
                      <td className="py-2.5 pr-4 text-[#FF3355]">{log.sourceIp}</td>
                      <td className="py-2.5 pr-4 text-[var(--text-primary)] font-sans">{log.action}</td>
                      <td className="py-2.5 text-[var(--text-muted)]">{log.payload}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
