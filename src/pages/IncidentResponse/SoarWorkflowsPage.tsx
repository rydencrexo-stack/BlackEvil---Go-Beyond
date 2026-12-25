import { useState } from 'react';
import { Play } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ActionButton, PageHeader, Panel } from '../../components/shared/UI';

export function SoarWorkflowsPage() {
  const { toast } = useApp();
  const [workflows, setWorkflows] = useState(blackevilApi.getSoarWorkflows());

  const toggleStatus = (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, status: w.status === 'Active' ? 'Paused' : 'Active' } : w,
      ),
    );
    toast(`Updated simulated workflow ${id} status.`, 'info');
  };

  const dryRun = (name: string) => {
    toast(`Dry-run simulation completed for "${name}". No live systems touched.`, 'success');
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Defence · Automated Orchestration"
        title="SOAR Workflows"
        description="Configure and dry-run defensive automation playbooks connecting telemetry triggers to approval-gated containment steps."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        {workflows.map((wf) => (
          <Panel key={wf.id} className="flex flex-col justify-between gap-2">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {wf.id} · Trigger: {wf.trigger}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                    {wf.name}
                  </h2>
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    wf.status === 'Active' ? 'text-[#22C55E]' : 'text-[#F59E0B]'
                  }`}
                >
                  {wf.status}
                </span>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5 text-xs text-[var(--text-secondary)]">
                {wf.steps.map((step, idx) => (
                  <div key={step} className="flex items-center gap-2.5">
                    <span className="font-mono text-[var(--text-muted)] w-5">0{idx + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                {wf.runsLast30d} runs / 30d · {wf.avgExecutionSec}s avg
              </div>
              <div className="flex items-center gap-2">
                <ActionButton variant="secondary" onClick={() => toggleStatus(wf.id)}>
                  {wf.status === 'Active' ? 'Pause' : 'Enable'}
                </ActionButton>
                <ActionButton variant="primary" onClick={() => dryRun(wf.name)}>
                  <Play className="w-3.5 h-3.5" />
                  Dry Run
                </ActionButton>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
