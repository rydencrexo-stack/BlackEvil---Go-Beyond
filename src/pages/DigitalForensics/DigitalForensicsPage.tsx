import { useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  KpiCard,
  PageHeader,
  Panel,
} from '../../components/shared/UI';

export function DigitalForensicsPage({ mode = 'forensics' }: { mode?: 'forensics' | 'explorer' }) {
  const { toast } = useApp();
  const initialEvidence = blackevilApi.getEvidence();
  const [evidenceList, setEvidenceList] = useState(initialEvidence);
  const [selectedId, setSelectedId] = useState(initialEvidence[0].id);
  const [query, setQuery] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const visible = evidenceList.filter((ev) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      ev.id.toLowerCase().includes(q) ||
      ev.title.toLowerCase().includes(q) ||
      ev.asset.toLowerCase().includes(q) ||
      ev.sha256.toLowerCase().includes(q)
    );
  });

  const active = visible.find((e) => e.id === selectedId) ?? visible[0] ?? evidenceList[0];

  const verifyHash = (id: string) => {
    setEvidenceList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, integrity: 'Verified' } : item)),
    );
    toast(`SHA-256 digest verification simulated as intact for ${id}.`, 'success');
  };

  const copyHash = (hash: string) => {
    navigator.clipboard?.writeText(hash).catch(() => {});
    toast('SHA-256 hash copied to clipboard.', 'success');
  };

  const saveNote = () => {
    if (!noteInput.trim()) return;
    setEvidenceList((prev) =>
      prev.map((item) =>
        item.id === active.id
          ? { ...item, notes: `${item.notes} | ${noteInput.trim()}` }
          : item,
      ),
    );
    setNoteInput('');
    toast(`Updated forensic note on ${active.id}.`, 'success');
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Investigation · Sample Evidence Vault"
        title={mode === 'explorer' ? 'Evidence Explorer' : 'Digital Forensics Workspace'}
        description="Inspect simulated forensic artifacts, SHA-256 integrity digests, chain-of-custody logs, acquisition metadata, and analyst notes. All records are sample demonstration data."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Sample Artifacts" value={evidenceList.length} meta="WORM vault simulation" />
        <KpiCard label="Integrity Verified" value={evidenceList.filter((e) => e.integrity === 'Verified').length} meta="SHA-256 match" accent="success" />
        <KpiCard label="Pending Checks" value={evidenceList.filter((e) => e.integrity === 'Pending Check').length} meta="Awaiting hash verify" accent="warning" />
        <KpiCard label="Total Volume" value="20.4 GB" meta="Compressed captures" accent="magenta" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-5 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search evidence ID, asset, or SHA-256..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
            />
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {visible.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedId(ev.id)}
                className={`w-full text-left py-3 px-2.5 rounded-lg transition-colors cursor-pointer ${
                  ev.id === active.id ? 'bg-[#E11D48]/10' : 'hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[var(--text-muted)]">{ev.id} · {ev.type}</span>
                  <span className={ev.integrity === 'Verified' ? 'text-[#22C55E]' : 'text-[#F59E0B]'}>
                    {ev.integrity}
                  </span>
                </div>
                <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">{ev.title}</div>
                <div className="mt-1 text-xs font-mono text-[var(--text-muted)]">
                  {ev.asset} · {ev.size} · {ev.incidentId}
                </div>
              </button>
            ))}
          </div>
        </Panel>

        <div className="xl:col-span-7 space-y-4">
          <Panel className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-xs font-mono text-[var(--text-muted)]">
                  {active.id} · {active.collectedAt}
                </div>
                <h2 className="mt-1 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {active.title}
                </h2>
              </div>
              <ActionButton
                variant={active.integrity === 'Verified' ? 'secondary' : 'primary'}
                onClick={() => verifyHash(active.id)}
              >
                <Check className="w-3.5 h-3.5" />
                {active.integrity === 'Verified' ? 'Re-verify SHA-256' : 'Verify Hash'}
              </ActionButton>
            </div>

            <div>
              <div className="text-[11px] text-[var(--text-muted)] mb-1">
                SHA-256 Hash Value (Sample Digest)
              </div>
              <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <code className="font-mono text-[11px] text-[var(--text-primary)] break-all">
                  {active.sha256}
                </code>
                <button
                  type="button"
                  onClick={() => copyHash(active.sha256)}
                  className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                  aria-label="Copy SHA-256 hash"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y divide-[var(--border-subtle)] text-xs">
              {Object.entries({
                Incident: active.incidentId,
                Asset: active.asset,
                Collector: active.collector,
                Size: active.size,
                ...active.metadata,
              }).map(([k, v]) => (
                <div key={k} className="py-2 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
              Chain of Custody Log
            </h3>
            <div className="space-y-2">
              {active.custodyHistory.map((step, idx) => (
                <div key={idx} className="flex items-start justify-between gap-2 text-xs pb-3 border-b last:border-b-0 last:pb-0 border-[var(--border-subtle)]">
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">{step.action}</div>
                    <div className="text-[var(--text-muted)] mt-0.5">
                      {step.actor} · {step.location}
                    </div>
                  </div>
                  <div className="font-mono text-[var(--text-muted)] shrink-0 tabular-nums">
                    {step.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              Investigation Notes
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
              {active.notes}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveNote()}
                placeholder="Append forensic finding note..."
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
              />
              <ActionButton variant="secondary" onClick={saveNote}>
                Save Note
              </ActionButton>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
