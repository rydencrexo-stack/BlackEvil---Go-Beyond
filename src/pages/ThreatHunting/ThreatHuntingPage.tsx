import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ActionButton, PageHeader, Panel, SeverityText } from '../../components/shared/UI';

const SAMPLE_QUERIES = [
  { label: 'Critical Exfiltration & DB Dumps', query: 'severity:Critical OR source:PostgreSQL' },
  { label: 'Marcus Keller Activity', query: 'user:m.keller' },
  { label: 'Tor Exit IP Pivots', query: 'ip:185.220.101.47' },
  { label: 'Honeypot & Canary Triggers', query: 'source:Honeypot' },
  { label: 'PowerShell Execution', query: 'powershell' },
];

export function ThreatHuntingPage() {
  const { toast } = useApp();
  const events = blackevilApi.getEvents();
  const [queryText, setQueryText] = useState(SAMPLE_QUERIES[1].query);
  const [executedQuery, setExecutedQuery] = useState(SAMPLE_QUERIES[1].query);
  const [history, setHistory] = useState<string[]>([
    SAMPLE_QUERIES[0].query,
    SAMPLE_QUERIES[1].query,
  ]);
  const [note, setNote] = useState('Hunting pivot confirms single-endpoint staging between Okta login and AD GPO mutation.');

  const runQuery = (q?: string) => {
    const target = (q ?? queryText).trim();
    setQueryText(target);
    setExecutedQuery(target);
    if (target && !history.includes(target)) {
      setHistory((prev) => [target, ...prev.slice(0, 5)]);
    }
    toast('Executed local demo query against simulated event logs.', 'info');
  };

  const results = useMemo(() => {
    const raw = executedQuery.trim().toLowerCase();
    if (!raw) return events;
    const clauses = raw.split(/\s+or\s+/i).map((c) => c.trim()).filter(Boolean);
    return events.filter((ev) => {
      const hay = `${ev.id} ${ev.source} ${ev.user} ${ev.host} ${ev.sourceIp} ${ev.entity} ${ev.eventType} ${ev.severity} ${ev.mitreId} ${ev.summary}`.toLowerCase();
      return clauses.some((clause) => {
        const val = clause.includes(':') ? clause.split(':').slice(1).join(':').trim() : clause;
        return hay.includes(val);
      });
    });
  }, [events, executedQuery]);

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Investigation · Local Demo Query Engine"
        title="Threat Hunting Workspace"
        description="Run hypothesis-driven searches locally against the included simulated security log dataset. Queries execute client-side only and do not connect to external infrastructure."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="hunt-query" className="text-xs font-semibold text-[var(--text-primary)]">
              Investigation Query Editor
            </label>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {results.length} matching records
            </span>
          </div>
          <textarea
            id="hunt-query"
            rows={3}
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            className="w-full p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
            placeholder="Try: user:m.keller OR severity:Critical"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_QUERIES.map((sq) => (
                <button
                  key={sq.label}
                  type="button"
                  onClick={() => runQuery(sq.query)}
                  className="px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] text-[11px] text-[var(--text-secondary)] cursor-pointer transition-colors"
                >
                  {sq.label}
                </button>
              ))}
            </div>
            <ActionButton variant="primary" onClick={() => runQuery()}>
              <Play className="w-3.5 h-3.5" />
              Run Demo Query
            </ActionButton>
          </div>
        </Panel>

        <Panel className="xl:col-span-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Query History</h3>
            <div className="space-y-1.5">
              {history.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => runQuery(h)}
                  className="w-full text-left px-2.5 py-2 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] font-mono text-[11px] text-[var(--text-secondary)] truncate cursor-pointer"
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <label htmlFor="hunt-notes" className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              Hunt Findings Note
            </label>
            <textarea
              id="hunt-notes"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
            />
          </div>
        </Panel>
      </div>

      <Panel>
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
          Query Results ({results.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 pr-4">User / Host</th>
                <th className="py-2.5 pr-4">Event Type</th>
                <th className="py-2.5 pr-4">MITRE</th>
                <th className="py-2.5 pr-4">Severity</th>
                <th className="py-2.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {results.map((ev) => (
                <tr key={ev.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                  <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)] whitespace-nowrap tabular-nums">{ev.timestamp}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-secondary)] whitespace-nowrap">{ev.source}</td>
                  <td className="py-2.5 pr-4 font-mono text-[var(--text-primary)] whitespace-nowrap">{ev.user} · {ev.host}</td>
                  <td className="py-2.5 pr-4 text-[var(--text-primary)] whitespace-nowrap">{ev.eventType}</td>
                  <td className="py-2.5 pr-4 font-mono text-[#D946EF] whitespace-nowrap">{ev.mitreId}</td>
                  <td className="py-2.5 pr-4"><SeverityText severity={ev.severity} /></td>
                  <td className="py-2.5 text-[var(--text-muted)] max-w-xs truncate">{ev.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
