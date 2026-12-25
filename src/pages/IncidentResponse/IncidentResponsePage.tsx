import { Check, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  KpiCard,
  PageHeader,
  Panel,
  SeverityText,
} from '../../components/shared/UI';

export function IncidentResponsePage() {
  const { responseActions, updateResponseActionStatus, navigate } = useApp();

  const pending = responseActions.filter((a) => a.status === 'Pending Approval').length;
  const approved = responseActions.filter(
    (a) => a.status === 'Approved' || a.status === 'Simulated Complete',
  ).length;
  const rejected = responseActions.filter((a) => a.status === 'Rejected').length;

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Defence · Human-in-the-Loop Containment"
        title="Incident Response & Approval Queue"
        description="Approve or reject simulated containment recommendations. No disruptive production actions are executed from this demonstration console."
        actions={
          <ActionButton variant="secondary" onClick={() => navigate('soar-workflows')}>
            View SOAR Workflows
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Recommended Actions" value={responseActions.length} meta="Simulated playbook outputs" />
        <KpiCard label="Pending Approval" value={pending} meta="Awaiting analyst review" accent="warning" />
        <KpiCard label="Approved / Complete" value={approved} meta="Simulated execution" accent="success" />
        <KpiCard label="Rejected" value={rejected} meta="Deferred or overridden" />
      </div>

      <Panel>
        <div className="divide-y divide-[var(--border-subtle)]">
          {responseActions.map((act) => (
            <div
              key={act.id}
              className="py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[var(--text-muted)]">{act.id} · {act.incidentId}</span>
                  <span className="text-[var(--text-muted)]">{act.category}</span>
                  <SeverityText severity={act.severity} />
                  <span className="font-mono text-[var(--text-muted)]">Updated {act.updatedAt}</span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{act.title}</div>
                <div className="text-xs font-mono text-[#D946EF]">Target: {act.target}</div>
                <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {act.rationale} Impact: {act.impact}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span
                  className={`text-xs font-medium mr-2 ${
                    act.status === 'Pending Approval'
                      ? 'text-[#F59E0B]'
                      : act.status === 'Rejected'
                        ? 'text-[#FF3355]'
                        : 'text-[#22C55E]'
                  }`}
                >
                  {act.status}
                </span>
                {act.status === 'Pending Approval' ? (
                  <>
                    <ActionButton
                      variant="primary"
                      onClick={() => updateResponseActionStatus(act.id, 'Approved')}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </ActionButton>
                    <ActionButton
                      variant="danger"
                      onClick={() => updateResponseActionStatus(act.id, 'Rejected')}
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </ActionButton>
                  </>
                ) : (
                  <ActionButton
                    variant="secondary"
                    onClick={() => updateResponseActionStatus(act.id, 'Pending Approval')}
                  >
                    Reopen
                  </ActionButton>
                )}
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
