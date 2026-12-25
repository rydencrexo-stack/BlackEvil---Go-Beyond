import { useState } from 'react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  KpiCard,
  PageHeader,
  Panel,
  SeverityText,
} from '../../components/shared/UI';

export function IncidentsPage() {
  const { activeIncidentId, setActiveIncidentId, navigate, toast } = useApp();
  const incidents = blackevilApi.getIncidents();
  const [notesById, setNotesById] = useState<Record<string, string>>({
    'INC-2026-0412': 'Confirmed Tor-routed MFA fatigue followed by unauthorized delegation edit. Containment actions queued for lead approval.',
  });
  const [draftNote, setDraftNote] = useState('');

  const active = incidents.find((i) => i.id === activeIncidentId) ?? incidents[0];

  const saveNote = () => {
    if (!draftNote.trim()) return;
    setNotesById((prev) => ({
      ...prev,
      [active.id]: prev[active.id] ? `${prev[active.id]}\n\n${draftNote.trim()}` : draftNote.trim(),
    }));
    setDraftNote('');
    toast(`Investigation note appended to ${active.id}.`, 'success');
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Investigation · Case Queue"
        title="Incident Management"
        description="Coordinate active security cases across affected assets, identities, MITRE tactics, and investigation handoff notes."
        actions={
          <ActionButton variant="primary" onClick={() => navigate('incident-response')}>
            Open Response Actions
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Total Cases" value={incidents.length} meta="Simulated register" />
        <KpiCard label="Critical Severity" value={incidents.filter((i) => i.severity === 'Critical').length} meta="Active escalation" accent="crimson" />
        <KpiCard label="Open / Investigating" value={incidents.filter((i) => i.status === 'Active' || i.status === 'Investigating').length} meta="Assigned to analysts" accent="magenta" />
        <KpiCard label="Contained / Closed" value={incidents.filter((i) => i.status === 'Contained' || i.status === 'Closed').length} meta="Stabilized cases" accent="success" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-5 p-3">
          <div className="divide-y divide-[var(--border-subtle)]">
            {incidents.map((inc) => (
              <button
                key={inc.id}
                type="button"
                onClick={() => setActiveIncidentId(inc.id)}
                className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer ${
                  inc.id === active.id ? 'bg-[#E11D48]/10' : 'hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-[var(--text-muted)]">{inc.id}</span>
                  <SeverityText severity={inc.severity} />
                </div>
                <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">{inc.title}</div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{inc.status} · {inc.assignee}</span>
                  <span className="font-mono text-[#FF3355] tabular-nums">Risk {inc.riskScore}</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>

        <div className="xl:col-span-7 space-y-4">
          <Panel className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <div className="font-mono text-xs text-[var(--text-muted)]">
                  {active.id} · Updated {active.updatedAt} UTC
                </div>
                <h2 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
                  {active.title}
                </h2>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[var(--text-muted)]">Risk Score</div>
                <div className="font-mono text-2xl font-semibold text-[#FF3355] tabular-nums">
                  {active.riskScore} / 100
                </div>
              </div>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{active.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-[var(--border-subtle)]">
              <div>
                <div className="text-[var(--text-muted)] mb-1">Affected Assets</div>
                <div className="font-mono text-[var(--text-primary)] leading-relaxed">
                  {active.affectedAssets.join(', ')}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)] mb-1">Affected Identities</div>
                <div className="font-mono text-[var(--text-primary)] leading-relaxed">
                  {active.affectedIdentities.join(', ')}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)] mb-1">MITRE Tactics</div>
                <div className="text-[#D946EF] leading-relaxed">{active.mitreTactics.join(' · ')}</div>
              </div>
              <div>
                <div className="text-[var(--text-muted)] mb-1">Assignee &amp; Status</div>
                <div className="text-[var(--text-primary)]">{active.assignee} · {active.status}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
              <ActionButton variant="primary" onClick={() => navigate('attack-chain')}>
                View Attack Chain
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => navigate('ai-assistant')}>
                Ask AI Assistant
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => navigate('digital-forensics')}>
                Open Forensics
              </ActionButton>
            </div>
          </Panel>

          <Panel>
            <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
              Investigation Notes
            </h3>
            <div className="text-xs text-[var(--text-secondary)] whitespace-pre-line leading-relaxed mb-3 min-h-[48px]">
              {notesById[active.id] || 'No analyst notes recorded yet for this simulated case.'}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveNote()}
                placeholder="Add timestamped investigation note..."
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
              />
              <ActionButton variant="secondary" onClick={saveNote}>
                Add Note
              </ActionButton>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
