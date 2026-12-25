import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Download, RefreshCw, ShieldAlert } from 'lucide-react';
import {
  attackChainActivitySeries,
  attackSourcesData,
  eventDistributionBySource,
  mockEvents,
  severityDistribution,
  threatActivitySeries,
} from '../../data/mockEvents';
import { useApp } from '../../context/AppContext';
import { blackevilApi } from '../../services/api';
import {
  ActionButton,
  DetailDrawer,
  KpiCard,
  PageHeader,
  Panel,
  SeverityText,
} from '../../components/shared/UI';
import { ChartTooltip } from '../../components/charts/Charts';
import { ThreatIntelTicker } from '../../components/dashboard/ThreatIntelTicker';
import { GlassSelect } from '../../components/shared/GlassSelect';
import type { SecurityEvent } from '../../types';
import { downloadCsv } from '../../utils/export';

export function CommandCentrePage() {
  const { navigate, detections, toast } = useApp();
  const kpiRef = useRef<HTMLDivElement>(null);

  const [severityFilter, setSeverityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);

  const incidents = blackevilApi.getIncidents();
  const identities = blackevilApi.getIdentities();
  const assets = blackevilApi.getAssets();

  useEffect(() => {
    if (!kpiRef.current) return;
    const cards = kpiRef.current.children;
    gsap.fromTo(
      cards,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.035, ease: 'power2.out', clearProps: 'transform' },
    );
  }, []);

  const sources = useMemo(() => ['All', ...Array.from(new Set(mockEvents.map((e) => e.source)))], []);
  const eventTypes = useMemo(() => ['All', ...Array.from(new Set(mockEvents.map((e) => e.eventType)))], []);

  const filteredEvents = useMemo(
    () =>
      mockEvents.filter((e) => {
        if (criticalOnly && e.severity !== 'Critical') return false;
        if (severityFilter !== 'All' && e.severity !== severityFilter) return false;
        if (sourceFilter !== 'All' && e.source !== sourceFilter) return false;
        if (typeFilter !== 'All' && e.eventType !== typeFilter) return false;
        return true;
      }),
    [criticalOnly, severityFilter, sourceFilter, typeFilter],
  );

  const handleRefresh = () => {
    setRefreshing(true);
    toast('Telemetry stream refreshed.', 'success');
    window.setTimeout(() => setRefreshing(false), 600);
  };

  const handleExport = () => {
    downloadCsv(
      'blackevil-command-events.csv',
      filteredEvents.map((e) => ({
        ID: e.id,
        Timestamp: e.timestamp,
        Source: e.source,
        User: e.user,
        Host: e.host,
        Type: e.eventType,
        Severity: e.severity,
        Status: e.status,
        MITRE: e.mitreId,
      })),
    );
    toast('Exported filtered simulated events to CSV.', 'success');
  };

  return (
    <div className="space-y-2">
      <ThreatIntelTicker />

      <PageHeader
        title="Command Centre"
        description="Unified identity, endpoint, cloud, network, and database telemetry."
        actions={
          <>
            <ActionButton
              variant={criticalOnly ? 'danger' : 'secondary'}
              onClick={() => setCriticalOnly((v) => !v)}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {criticalOnly ? 'Showing Critical' : 'Critical Only'}
            </ActionButton>
            <ActionButton variant="secondary" onClick={handleRefresh}>
              <RefreshCw className={`w-3.5 h-3.5 transition-transform duration-500 ${refreshing ? 'rotate-180' : ''}`} />
              Refresh
            </ActionButton>
            <ActionButton variant="secondary" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </ActionButton>
            <ActionButton variant="primary" onClick={() => navigate('attack-chain')}>
              Attack Chain
              <ArrowUpRight className="w-3.5 h-3.5" />
            </ActionButton>
          </>
        }
      />

      {/* 8 KPI Cards — compact height, bold animated count from 0 */}
      <div ref={kpiRef} className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard
          label="Total Security Events"
          value={347400}
          meta="Last 24h telemetry stream"
          onClick={() => navigate('event-correlation')}
        />
        <KpiCard
          label="Active Threats"
          value={detections.filter((d) => d.status !== 'Resolved').length}
          meta="Requires analyst triage"
          accent="crimson"
          onClick={() => navigate('threat-detection')}
        />
        <KpiCard
          label="Critical Incidents"
          value={incidents.filter((i) => i.severity === 'Critical').length}
          meta="INC-2026-0412 active"
          accent="crimson"
          onClick={() => navigate('incidents')}
        />
        <KpiCard
          label="Anomalies Detected"
          value={31}
          meta="5 behavioral categories"
          accent="magenta"
          onClick={() => navigate('anomaly-intelligence')}
        />
        <KpiCard
          label="Correlated Attack Chains"
          value={4}
          meta="7-stage primary chain"
          accent="magenta"
          onClick={() => navigate('attack-chain')}
        />
        <KpiCard
          label="Protected Assets"
          value={assets.length + 1418}
          meta="Cloud, servers, endpoints"
          accent="success"
          onClick={() => navigate('attack-surface')}
        />
        <KpiCard
          label="High-Risk Identities"
          value={identities.filter((i) => i.riskScore >= 70).length}
          meta="2 compromised accounts"
          accent="warning"
          onClick={() => navigate('identity-risk')}
        />
        <KpiCard
          label="Pending Investigations"
          value={incidents.filter((i) => i.status === 'Investigating' || i.status === 'Active').length}
          meta="Assigned across 3 analysts"
          onClick={() => navigate('incidents')}
        />
      </div>

      {/* Visualizations Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2 items-start">
        <Panel className="xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Threat Activity Over Time
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Hourly correlated detections versus behavioral anomalies
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-[#E11D48]" /> Threats
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-[#D946EF]" /> Anomalies
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-[#F59E0B]" /> Blocked
              </span>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={threatActivitySeries}>
                <defs>
                  <linearGradient id="threatFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="anomFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D946EF" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#D946EF" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} width={32} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#F59E0B" strokeWidth={1.6} fill="none" />
                <Area type="monotone" dataKey="threats" name="Threats" stroke="#E11D48" strokeWidth={2} fill="url(#threatFill)" />
                <Area type="monotone" dataKey="anomalies" name="Anomalies" stroke="#D946EF" strokeWidth={1.8} fill="url(#anomFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="xl:col-span-4 flex flex-col">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Severity Distribution
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-2">
            Active alerts by triage severity
          </p>
          <div className="h-[200px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={2}
                  stroke="none"
                >
                  {severityDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
            {severityDistribution.map((s) => (
              <div key={s.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[var(--text-muted)]">
                  <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Visualizations Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2 items-start">
        <Panel>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Attack Sources</h2>
          <p className="text-xs text-[var(--text-muted)] mb-2">Top active threat vectors</p>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attackSourcesData} layout="vertical" margin={{ left: 0, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis type="number" stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="source" stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} width={105} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Signals" fill="#E11D48" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Threat Detection Trends</h2>
          <p className="text-xs text-[var(--text-muted)] mb-3">Escalated detections per interval</p>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={threatActivitySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} width={28} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="threats" name="Detections" stroke="#FF3355" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="anomalies" name="Anomalies" stroke="#D946EF" strokeWidth={1.6} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Attack Chain Activity</h2>
          <p className="text-xs text-[var(--text-muted)] mb-3">Observed events by kill-chain stage</p>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attackChainActivitySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="stage" stroke="var(--chart-axis)" fontSize={9.5} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={42} />
                <YAxis stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} width={26} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Events" fill="#D946EF" radius={[4, 4, 0, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Security Event Distribution</h2>
          <p className="text-xs text-[var(--text-muted)] mb-3">Ingest volume by telemetry source</p>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventDistributionBySource}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="source" stroke="var(--chart-axis)" fontSize={9.5} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={42} />
                <YAxis stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} width={34} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="volume" name="Events" fill="#475569" radius={[4, 4, 0, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Live Activity Stream */}
      <Panel>
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Live Event Activity Stream
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Select any row to inspect full MITRE mapping and correlated incident context.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <GlassSelect
              ariaLabel="Filter by severity"
              prefix="Severity"
              value={severityFilter}
              onChange={setSeverityFilter}
              options={['All', 'Critical', 'High', 'Medium', 'Low']}
            />
            <GlassSelect
              ariaLabel="Filter by event source"
              prefix="Source"
              value={sourceFilter}
              onChange={setSourceFilter}
              options={sources}
            />
            <GlassSelect
              ariaLabel="Filter by event type"
              prefix="Type"
              value={typeFilter}
              onChange={setTypeFilter}
              options={eventTypes}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">Event Source</th>
                <th className="py-2.5 pr-4">User / Entity</th>
                <th className="py-2.5 pr-4">Event Type</th>
                <th className="py-2.5 pr-4">Severity</th>
                <th className="py-2.5 pr-4">MITRE</th>
                <th className="py-2.5 text-right">Detection Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {filteredEvents.map((ev) => (
                <tr
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  className="hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                >
                  <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                    {ev.timestamp}
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--text-secondary)] whitespace-nowrap">
                    {ev.source}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-[var(--text-primary)] max-w-[200px] truncate">
                    {ev.entity}
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--text-primary)] whitespace-nowrap">
                    {ev.eventType}
                  </td>
                  <td className="py-2.5 pr-4">
                    <SeverityText severity={ev.severity} />
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-[#D946EF] whitespace-nowrap">
                    {ev.mitreId}
                  </td>
                  <td className="py-2.5 text-right text-[var(--text-secondary)] whitespace-nowrap">
                    {ev.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredEvents.length === 0 && (
          <div className="py-8 text-center text-xs text-[var(--text-muted)]">
            No simulated events match your active filters.
          </div>
        )}
      </Panel>

      <DetailDrawer
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.eventType || ''}
        subtitle={selectedEvent ? `${selectedEvent.id} · ${selectedEvent.timestamp} UTC` : ''}
      >
        {selectedEvent && (
          <>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {selectedEvent.summary}
            </p>
            <div className="divide-y divide-[var(--border-subtle)] text-xs border-t border-b border-[var(--border-subtle)]">
              {[
                ['Severity', selectedEvent.severity],
                ['Status', selectedEvent.status],
                ['Source', selectedEvent.source],
                ['User', selectedEvent.user],
                ['Host', selectedEvent.host],
                ['Source IP', selectedEvent.sourceIp],
                ['MITRE Technique', `${selectedEvent.mitreId} · ${selectedEvent.mitreTactic}`],
                ['Correlated Incident', selectedEvent.incidentId || 'Unassigned'],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedEvent.incidentId && (
                <ActionButton
                  variant="primary"
                  onClick={() => {
                    setSelectedEvent(null);
                    navigate('attack-chain');
                  }}
                >
                  Open Attack Chain
                </ActionButton>
              )}
              <ActionButton
                variant="secondary"
                onClick={() => {
                  setSelectedEvent(null);
                  navigate('intelligence-graph');
                }}
              >
                Explore in Graph
              </ActionButton>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}
