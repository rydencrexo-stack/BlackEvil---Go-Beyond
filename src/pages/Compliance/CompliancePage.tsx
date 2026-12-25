import { useMemo, useState } from 'react';
import { blackevilApi } from '../../services/api';
import { KpiCard, PageHeader, Panel, SegmentedTabs } from '../../components/shared/UI';

export function CompliancePage() {
  const controls = blackevilApi.getComplianceControls();
  const [framework, setFramework] = useState<'All' | 'NIST CSF' | 'ISO 27001'>('All');

  const visible = useMemo(
    () => (framework === 'All' ? controls : controls.filter((c) => c.framework === framework)),
    [controls, framework],
  );

  const avgCoverage = Math.round(visible.reduce((s, c) => s + c.coverage, 0) / visible.length);

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Defence · Framework Mapping"
        title="Compliance Intelligence"
        description="Illustrative control coverage mapped against NIST CSF and ISO 27001 requirements to prioritize security hardening gaps."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Mean Coverage" value={`${avgCoverage}%`} meta={`${visible.length} tracked controls`} accent="warning" />
        <KpiCard label="Compliant Controls" value={visible.filter((c) => c.status === 'Compliant').length} meta="Ready for audit" accent="success" />
        <KpiCard label="Partial Coverage" value={visible.filter((c) => c.status === 'Partial').length} meta="In remediation" accent="warning" />
        <KpiCard label="Open Gaps" value={visible.filter((c) => c.status === 'Gap').length} meta="Priority action items" accent="crimson" />
      </div>

      <Panel>
        <div className="mb-4">
          <SegmentedTabs
            value={framework}
            onChange={setFramework}
            options={[
              { id: 'All', label: 'All Frameworks', count: controls.length },
              { id: 'NIST CSF', label: 'NIST CSF' },
              { id: 'ISO 27001', label: 'ISO 27001' },
            ]}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Control</th>
                <th className="py-2.5 pr-4">Framework</th>
                <th className="py-2.5 pr-4">Domain</th>
                <th className="py-2.5 pr-4">Coverage</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Owner</th>
                <th className="py-2.5 text-right">Last Reviewed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {visible.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[var(--text-primary)]">{c.title}</div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">{c.controlId}</div>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)] whitespace-nowrap">{c.framework}</td>
                  <td className="py-3 pr-4 text-[var(--text-muted)]">{c.domain}</td>
                  <td className="py-3 pr-4 w-44">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${c.coverage}%`,
                            backgroundColor:
                              c.coverage >= 85 ? '#22C55E' : c.coverage >= 60 ? '#F59E0B' : '#E11D48',
                          }}
                        />
                      </div>
                      <span className="font-mono tabular-nums text-[var(--text-primary)] w-9 text-right">
                        {c.coverage}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={c.status === 'Compliant' ? 'text-[#22C55E]' : c.status === 'Partial' ? 'text-[#F59E0B]' : 'text-[#FF3355] font-medium'}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{c.owner}</td>
                  <td className="py-3 text-right font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">{c.lastReviewed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
