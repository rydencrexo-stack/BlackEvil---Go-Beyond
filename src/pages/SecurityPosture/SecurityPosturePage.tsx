import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { blackevilApi } from '../../services/api';
import { KpiCard, PageHeader, Panel, SeverityText } from '../../components/shared/UI';
import { ChartTooltip } from '../../components/charts/Charts';

export function SecurityPosturePage() {
  const assets = blackevilApi.getAssets();
  const identities = blackevilApi.getIdentities();

  const zoneRisk = ['External', 'DMZ', 'Internal', 'Cloud'].map((zone) => {
    const items = assets.filter((a) => a.zone === zone);
    const avg = items.length ? Math.round(items.reduce((s, a) => s + a.exposureRisk, 0) / items.length) : 0;
    return { zone, risk: avg };
  });

  const avgRisk = Math.round(assets.reduce((s, a) => s + a.exposureRisk, 0) / assets.length);
  const misconfigs = assets.flatMap((a) => a.misconfigurations.map((m) => ({ asset: a.name, issue: m, criticality: a.criticality })));

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Defence · Illustrative Posture"
        title="Security Posture"
        description="Track configuration hygiene, exposure risk across network zones, vulnerability density, and high-risk identity concentration."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Avg Exposure Risk" value={`${avgRisk} / 100`} meta="Across key assets" accent="warning" />
        <KpiCard label="Active Misconfigs" value={misconfigs.length} meta="Remediation backlog" accent="crimson" />
        <KpiCard label="Total CVEs" value={assets.reduce((s, a) => s + a.cveCount, 0)} meta="Linked to key hosts" accent="magenta" />
        <KpiCard label="Elevated Identities" value={identities.filter((i) => i.riskScore >= 60).length} meta="MFA & privilege gaps" accent="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        <Panel className="lg:col-span-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Exposure Risk by Zone</h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">Mean asset exposure score (illustrative)</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneRisk}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="zone" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="risk" name="Avg Risk" fill="#E11D48" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="lg:col-span-7">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Priority Misconfigurations ({misconfigs.length})
          </h2>
          <div className="divide-y divide-[var(--border-subtle)] text-xs max-h-[260px] overflow-y-auto pr-1">
            {misconfigs.map((m, i) => (
              <div key={i} className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[var(--text-primary)]">{m.asset}</div>
                  <div className="text-[var(--text-muted)] mt-0.5">{m.issue}</div>
                </div>
                <SeverityText severity={m.criticality} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
