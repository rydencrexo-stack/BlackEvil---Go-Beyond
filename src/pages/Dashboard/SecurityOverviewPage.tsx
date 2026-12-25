import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  KpiCard,
  PageHeader,
  Panel,
  SeverityText,
} from '../../components/shared/UI';
import { ChartTooltip } from '../../components/charts/Charts';
import { ThreatOriginMap } from '../../components/dashboard/ThreatOriginMap';
import { ThreatAttackHeatmap } from '../../components/dashboard/ThreatAttackHeatmap';

const domainCoverage = [
  { domain: 'Identity', score: 62 },
  { domain: 'Endpoints', score: 79 },
  { domain: 'Network', score: 86 },
  { domain: 'Cloud IAM', score: 68 },
  { domain: 'Database', score: 71 },
  { domain: 'Deception', score: 91 },
];

export function SecurityOverviewPage() {
  const { navigate, responseActions, setActiveIncidentId } = useApp();
  const incidents = blackevilApi.getIncidents();
  const controls = blackevilApi.getComplianceControls();

  const avgCompliance = Math.round(
    controls.reduce((acc, c) => acc + c.coverage, 0) / controls.length,
  );
  const pendingApprovals = responseActions.filter((a) => a.status === 'Pending Approval').length;

  return (
    <div className="space-y-2">
      <PageHeader
        title="Security Overview"
        description="Global threat origins, risk posture, and active investigations."
        actions={
          <ActionButton variant="primary" onClick={() => navigate('reports')}>
            View Reports
            <ArrowRight className="w-3.5 h-3.5" />
          </ActionButton>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Posture Readiness" value={`${avgCompliance}%`} meta="NIST CSF & ISO 27001" accent="warning" onClick={() => navigate('compliance')} />
        <KpiCard label="Primary Risk Incident" value="96 / 100" meta="INC-2026-0412" accent="crimson" onClick={() => navigate('attack-chain')} />
        <KpiCard label="Pending Approvals" value={pendingApprovals} meta="Sign-off required" accent="magenta" onClick={() => navigate('incident-response')} />
        <KpiCard label="Mean Time to Detect" value="6.4 min" meta="Trailing 30d avg" accent="success" onClick={() => navigate('reports')} />
      </div>

      {/* Interactive Global Threat Origin Map */}
      <ThreatOriginMap />

      {/* Live Global Threat Attack Heatmap */}
      <ThreatAttackHeatmap />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 items-start">
        <Panel className="lg:col-span-7">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Defensive Coverage by Domain</h2>
          <p className="text-xs text-[var(--text-muted)] mb-2">
            Control coverage percentages across enterprise layers
          </p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainCoverage}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="domain" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="score" name="Coverage %" fill="#E11D48" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="lg:col-span-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Active Investigations</h2>
          <p className="text-xs text-[var(--text-muted)] mb-2">
            Select a case to inspect details and lineage
          </p>
          <div className="divide-y divide-[var(--border-subtle)]">
            {incidents.map((inc) => (
              <button
                key={inc.id}
                type="button"
                onClick={() => {
                  setActiveIncidentId(inc.id);
                  navigate('incidents');
                }}
                className="w-full py-2.5 text-left hover:bg-[var(--bg-card-hover)] -mx-1.5 px-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[var(--text-muted)]">{inc.id}</span>
                  <SeverityText severity={inc.severity} />
                </div>
                <div className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                  {inc.title}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {inc.status} · {inc.assignee} · {inc.alertCount} alerts
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
