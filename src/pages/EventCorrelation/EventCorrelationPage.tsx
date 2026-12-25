import { useMemo, useState } from 'react';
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
import { useApp } from '../../context/AppContext';
import { ActionButton, PageHeader, Panel, SeverityText } from '../../components/shared/UI';
import { ChartTooltip } from '../../components/charts/Charts';

export function EventCorrelationPage() {
  const { navigate } = useApp();
  const groups = blackevilApi.getCorrelations();
  const events = blackevilApi.getEvents();
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0].id);

  const active = groups.find((g) => g.id === selectedGroupId) ?? groups[0];
  const linkedEvents = useMemo(
    () => events.filter((e) => active.relatedEventIds.includes(e.id)),
    [events, active],
  );

  const chartData = groups.map((g) => ({
    name: g.id,
    confidence: g.correlationConfidence,
    events: g.eventCount * 10,
  }));

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Detection · Cross-Telemetry Linkage"
        title="Event Correlation Engine"
        description="Connect seemingly isolated signals across identity, IP address, device, host, cloud resources, and databases. Correlation confidence is tracked separately from threat severity."
        actions={
          <ActionButton variant="primary" onClick={() => navigate('attack-chain')}>
            Open Attack Chain
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-7">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
            Correlation Clusters
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Select a pivot cluster to inspect linked events and relationship rationale
          </p>
          <div className="divide-y divide-[var(--border-subtle)]">
            {groups.map((g) => {
              const selected = g.id === active.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGroupId(g.id)}
                  className={`w-full text-left py-3.5 px-3 -mx-3 rounded-lg transition-colors cursor-pointer ${
                    selected ? 'bg-[#E11D48]/10' : 'hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[var(--text-muted)]">
                      {g.id} · Pivot: {g.pivotType}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[#D946EF] tabular-nums">
                        Link Confidence {g.correlationConfidence}%
                      </span>
                      <SeverityText severity={g.threatSeverity} />
                    </div>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">{g.title}</div>
                  <div className="mt-1 text-xs font-mono text-[var(--text-muted)]">
                    {g.pivotValue} · {g.eventCount} events · {g.timeWindow} window
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel className="xl:col-span-5 flex flex-col">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Correlation Confidence vs Cluster Scale
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Statistical linkage strength independent of impact severity
          </p>
          <div className="h-[220px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="confidence" name="Confidence %" fill="#D946EF" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
            <span className="font-semibold text-[var(--text-primary)]">Pivot Rationale: </span>
            {active.rationale}
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Correlated Events · {active.title}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Showing {linkedEvents.length} linked records pivoting on {active.pivotValue}
            </p>
          </div>
          <span className="font-mono text-xs text-[#D946EF]">
            Confidence {active.correlationConfidence}% · Threat Severity {active.threatSeverity}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Event ID</th>
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 pr-4">Host / Resource</th>
                <th className="py-2.5 pr-4">Event Type</th>
                <th className="py-2.5 pr-4">MITRE</th>
                <th className="py-2.5 text-right">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {linkedEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                  <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)]">{ev.id}</td>
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">{ev.timestamp}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-secondary)] whitespace-nowrap">{ev.source}</td>
                  <td className="py-2.5 pr-4 font-mono text-[var(--text-primary)]">{ev.entity}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-primary)]">{ev.eventType}</td>
                  <td className="py-2.5 pr-4 font-mono text-[#D946EF]">{ev.mitreId}</td>
                  <td className="py-2.5 text-right"><SeverityText severity={ev.severity} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
