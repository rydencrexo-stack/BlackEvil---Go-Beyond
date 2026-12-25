import { useMemo, useState } from 'react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  DetailDrawer,
  KpiCard,
  PageHeader,
  Panel,
  SegmentedTabs,
  SeverityText,
} from '../../components/shared/UI';
import type { IdentityProfile } from '../../types';

export function IdentityRiskPage() {
  const { navigate, toast } = useApp();
  const identities = blackevilApi.getIdentities();
  const [filter, setFilter] = useState<'All' | 'High Risk' | 'Elevated' | 'Dormant' | 'Normal'>('All');
  const [selected, setSelected] = useState<IdentityProfile | null>(null);

  const visible = useMemo(
    () => (filter === 'All' ? identities : identities.filter((i) => i.status === filter)),
    [identities, filter],
  );

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Intelligence · Identity Posture"
        title="Identity Risk Intelligence"
        description="Prioritize compromised human accounts, elevated service principals, dormant administrators, and MFA bypass anomalies."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Monitored Identities" value={identities.length} meta="Human & service principals" />
        <KpiCard label="High-Risk Accounts" value={identities.filter((i) => i.status === 'High Risk').length} meta="Immediate containment" accent="crimson" />
        <KpiCard label="Dormant Privileged" value={identities.filter((i) => i.status === 'Dormant').length} meta="Inactive > 90 days" accent="warning" />
        <KpiCard label="Suspicious Logins" value={identities.reduce((acc, i) => acc + i.suspiciousLogins, 0)} meta="Trailing 24h window" accent="magenta" />
      </div>

      <Panel>
        <div className="mb-4">
          <SegmentedTabs
            value={filter}
            onChange={setFilter}
            options={[
              { id: 'All', label: 'All', count: identities.length },
              { id: 'High Risk', label: 'High Risk' },
              { id: 'Elevated', label: 'Elevated' },
              { id: 'Dormant', label: 'Dormant' },
              { id: 'Normal', label: 'Normal' },
            ]}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Identity</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Risk Score</th>
                <th className="py-2.5 pr-4">Susp. Logins</th>
                <th className="py-2.5 pr-4">Priv. Changes</th>
                <th className="py-2.5 pr-4">MFA Status</th>
                <th className="py-2.5 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {visible.map((idn) => (
                <tr
                  key={idn.id}
                  onClick={() => setSelected(idn)}
                  className="hover:bg-[var(--bg-card-hover)] cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[var(--text-primary)]">{idn.name}</div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">{idn.email}</div>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{idn.accountType}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums">
                    <span className={idn.riskScore >= 80 ? 'text-[#FF3355] font-semibold' : idn.riskScore >= 60 ? 'text-[#F59E0B] font-semibold' : 'text-[#22C55E]'}>
                      {idn.riskScore} / 100
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-[var(--text-primary)]">{idn.suspiciousLogins}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-[var(--text-primary)]">{idn.privilegeChanges}</td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{idn.mfaStatus}</td>
                  <td className="py-3 text-right font-mono text-[var(--text-muted)] whitespace-nowrap">{idn.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.role} · ${selected.department}` : ''}
      >
        {selected && (
          <>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]">
                <div className="text-[var(--text-muted)]">Identity Risk Score</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#FF3355] tabular-nums">
                  {selected.riskScore}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]">
                <div className="text-[var(--text-muted)]">MFA Posture</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
                  {selected.mfaStatus}
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] text-xs border-y border-[var(--border-subtle)]">
              {[
                ['Email', selected.email],
                ['Account Type', selected.accountType],
                ['Status', selected.status],
                ['Suspicious Logins', String(selected.suspiciousLogins)],
                ['New Devices', String(selected.newDevices)],
                ['Privilege Changes', String(selected.privilegeChanges)],
                ['Abnormal Access', String(selected.abnormalAccess)],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Recent Activity History</h3>
              <div className="space-y-2">
                {selected.recentEvents.map((ev, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[var(--text-muted)]">{ev.timestamp}</span>
                      <SeverityText severity={ev.risk} />
                    </div>
                    <div className="mt-1 font-medium text-[var(--text-primary)]">{ev.action}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">{ev.resource}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <ActionButton
                variant="primary"
                onClick={() => {
                  toast(`Queued simulated session revocation review for ${selected.name}.`, 'success');
                  setSelected(null);
                  navigate('incident-response');
                }}
              >
                Queue Session Revocation
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => navigate('intelligence-graph')}>
                Pivot to Graph
              </ActionButton>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}
