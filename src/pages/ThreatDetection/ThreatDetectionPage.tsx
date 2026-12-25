import { useMemo, useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { blackevilApi } from '../../services/api';
import {
  ActionButton,
  DetailDrawer,
  EmptyState,
  KpiCard,
  PageHeader,
  Panel,
  SeverityText,
} from '../../components/shared/UI';
import { GlassSelect } from '../../components/shared/GlassSelect';
import type { ThreatDetection } from '../../types';

export function ThreatDetectionPage() {
  const { detections, updateDetectionStatus, navigate, toast } = useApp();
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'confidence' | 'timestamp'>('confidence');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [assigneeInput, setAssigneeInput] = useState('Nadia Rahman');

  const events = blackevilApi.getEvents();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return detections
      .filter((d) => {
        if (severityFilter !== 'All' && d.severity !== severityFilter) return false;
        if (statusFilter !== 'All' && d.status !== statusFilter) return false;
        if (!q) return true;
        return (
          d.id.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.identity.toLowerCase().includes(q) ||
          d.asset.toLowerCase().includes(q) ||
          d.mitreId.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const cmp =
          sortBy === 'confidence'
            ? a.confidence - b.confidence
            : a.timestamp.localeCompare(b.timestamp);
        return sortAsc ? cmp : -cmp;
      });
  }, [detections, query, severityFilter, statusFilter, sortBy, sortAsc]);

  const selected: ThreatDetection | null =
    detections.find((d) => d.id === selectedId) ?? null;

  const relatedEvents = useMemo(
    () => (selected ? events.filter((e) => selected.relatedEventIds.includes(e.id)) : []),
    [selected, events],
  );

  const toggleSort = (col: 'confidence' | 'timestamp') => {
    if (sortBy === col) setSortAsc((v) => !v);
    else {
      setSortBy(col);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Detection · Alert Triage"
        title="Threat Detection Workspace"
        description="Review high-confidence detections with MITRE ATT&CK context, triage alert status, assign incidents, and pivot into related events."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Total Detections" value={detections.length} meta="Active simulated queue" />
        <KpiCard
          label="Critical Alerts"
          value={detections.filter((d) => d.severity === 'Critical').length}
          meta="Immediate review"
          accent="crimson"
        />
        <KpiCard
          label="Investigating"
          value={detections.filter((d) => d.status === 'Investigating' || d.status === 'Escalated').length}
          meta="Owned by analysts"
          accent="magenta"
        />
        <KpiCard
          label="Resolved"
          value={detections.filter((d) => d.status === 'Resolved').length}
          meta="Closed this shift"
          accent="success"
        />
      </div>

      <Panel>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search detection, identity, asset, or MITRE ID..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#E11D48]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <GlassSelect
              ariaLabel="Filter detections by severity"
              prefix="Severity"
              value={severityFilter}
              onChange={setSeverityFilter}
              options={['All', 'Critical', 'High', 'Medium', 'Low']}
            />
            <GlassSelect
              ariaLabel="Filter detections by status"
              prefix="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={['All', 'Open', 'Investigating', 'Escalated', 'Resolved']}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No detections match your filters"
            description="Adjust the search text or reset filters to review all simulated alerts."
            actionLabel="Reset filters"
            onAction={() => {
              setQuery('');
              setSeverityFilter('All');
              setStatusFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[860px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Detection</th>
                  <th className="py-2.5 pr-4">Severity</th>
                  <th className="py-2.5 pr-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('confidence')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Confidence
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 pr-4">Identity / Asset</th>
                  <th className="py-2.5 pr-4">MITRE ATT&amp;CK</th>
                  <th className="py-2.5 pr-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('timestamp')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Timestamp
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {filtered.map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => {
                      setSelectedId(d.id);
                      setAssigneeInput(d.assignedTo || 'Nadia Rahman');
                    }}
                    className="hover:bg-[var(--bg-card-hover)] cursor-pointer transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[var(--text-primary)]">{d.title}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                        {d.id} · {d.source}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <SeverityText severity={d.severity} />
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[var(--text-primary)]">
                      {d.confidence}%
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-mono text-[var(--text-primary)]">{d.identity}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)] truncate max-w-[180px]">
                        {d.asset}
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-[#D946EF] whitespace-nowrap">
                      {d.mitreId}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                      {d.timestamp}
                    </td>
                    <td className="py-3 text-right font-medium text-[var(--text-secondary)] whitespace-nowrap">
                      {d.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.title || ''}
        subtitle={selected ? `${selected.id} · ${selected.mitreId} · ${selected.timestamp}` : ''}
      >
        {selected && (
          <>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">Detection Explanation</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{selected.explanation}</p>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] text-xs border-y border-[var(--border-subtle)]">
              {[
                ['Severity', selected.severity],
                ['Confidence', `${selected.confidence}%`],
                ['Event Source', selected.source],
                ['Identity', selected.identity],
                ['Asset', selected.asset],
                ['MITRE Technique', `${selected.mitreId} · ${selected.mitreTechnique}`],
                ['Incident Link', selected.incidentId || 'Unassigned'],
                ['Assigned Analyst', selected.assignedTo || 'Unassigned'],
                ['Current Status', selected.status],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2">Assign Analyst</h3>
              <div className="flex items-center gap-2">
                <GlassSelect
                  ariaLabel="Assign analyst"
                  value={assigneeInput}
                  onChange={setAssigneeInput}
                  align="left"
                  className="flex-1"
                  options={['Nadia Rahman', 'Tomasz Zielinski', 'Priya Menon', 'Daniel Okafor']}
                />
                <ActionButton
                  variant="secondary"
                  onClick={() => updateDetectionStatus(selected.id, 'Investigating', assigneeInput)}
                >
                  Assign
                </ActionButton>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2">Triage Actions</h3>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  variant="primary"
                  onClick={() => updateDetectionStatus(selected.id, 'Investigating', assigneeInput)}
                >
                  Mark as Investigated
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  onClick={() => {
                    updateDetectionStatus(selected.id, 'Escalated', assigneeInput);
                    toast(`Escalated ${selected.id} to ${selected.incidentId || 'new incident'}.`, 'info');
                  }}
                >
                  Escalate to Incident
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  onClick={() => updateDetectionStatus(selected.id, 'Resolved', assigneeInput)}
                >
                  Resolve Alert
                </ActionButton>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[var(--text-muted)]">
                  Related Events ({relatedEvents.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    navigate('event-correlation');
                  }}
                  className="text-xs text-[#E11D48] hover:underline cursor-pointer"
                >
                  Open Correlation Engine
                </button>
              </div>
              <div className="space-y-2">
                {relatedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[var(--text-muted)]">{ev.id} · {ev.timestamp}</span>
                      <SeverityText severity={ev.severity} />
                    </div>
                    <div className="mt-1 font-medium text-[var(--text-primary)]">{ev.eventType}</div>
                    <div className="mt-1 text-[var(--text-muted)] leading-relaxed">{ev.summary}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}
