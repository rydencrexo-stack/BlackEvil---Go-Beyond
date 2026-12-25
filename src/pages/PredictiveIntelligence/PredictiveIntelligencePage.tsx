import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ActionButton, PageHeader, Panel } from '../../components/shared/UI';

export function PredictiveIntelligencePage() {
  const { navigate, toast } = useApp();
  const paths = blackevilApi.getPredictivePaths();
  const [selectedId, setSelectedId] = useState(paths[0].id);

  const active = paths.find((p) => p.id === selectedId) ?? paths[0];

  const nodes: Node[] = useMemo(
    () =>
      active.steps.map((step, idx) => ({
        id: step.id,
        position: { x: idx * 290 + 30, y: 80 },
        data: {
          label: (
            <div className="text-left">
              <div className="text-[10px] font-mono text-[#858797]">
                {step.kind === 'current'
                  ? 'Observed State'
                  : step.kind === 'pivot'
                    ? 'Hypothetical Pivot'
                    : 'Projected Target'}{' '}
                · {step.mitreId}
              </div>
              <div className="mt-1 text-xs font-mono font-semibold text-[#F8FAFC]">
                {step.label}
              </div>
            </div>
          ),
        },
        style: {
          background: '#15161D',
          border:
            step.kind === 'target'
              ? '1px dashed #FF3355'
              : step.kind === 'pivot'
                ? '1px dashed #D946EF'
                : '1px solid #E11D48',
          borderRadius: 10,
          padding: '10px 14px',
          width: 230,
        },
      })),
    [active],
  );

  const edges: Edge[] = useMemo(
    () =>
      active.steps.slice(0, -1).map((step, idx) => ({
        id: `pe-${step.id}`,
        source: step.id,
        target: active.steps[idx + 1].id,
        animated: true,
        style: { stroke: '#D946EF', strokeDasharray: '6 4', strokeWidth: 1.8 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#D946EF' },
      })),
    [active],
  );

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Intelligence · Hypothetical Projections Only"
        title="Predictive Attack Intelligence"
        description="Graph-based attack path hypotheses estimating potential next targets if current exposures remain unmitigated. All predictions below are hypothetical assessments, not confirmed attacks."
        actions={
          <ActionButton variant="primary" onClick={() => navigate('incident-response')}>
            Stage Mitigations
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
        <Panel className="lg:col-span-4 p-3">
          <div className="divide-y divide-[var(--border-subtle)]">
            {paths.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer ${
                  p.id === active.id ? 'bg-[#D946EF]/10' : 'hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  <span>Hypothetical · {p.id}</span>
                  <span className="text-[#D946EF]">{p.confidence}% conf.</span>
                </div>
                <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">{p.title}</div>
                <div className="mt-1 text-xs font-mono text-[var(--text-muted)]">
                  Target: {p.targetAsset}
                </div>
              </button>
            ))}
          </div>
        </Panel>

        <div className="lg:col-span-8 space-y-4">
          <Panel className="p-0 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Hypothetical Path Visualization · {active.title}
              </span>
              <span className="text-[#D946EF] font-mono">
                Not confirmed · Confidence {active.confidence}%
              </span>
            </div>
            <div className="h-[250px] bg-[var(--flow-bg)]">
              <ReactFlow nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.25 }}>
                <Background color="var(--flow-dot)" gap={20} size={1} />
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>
          </Panel>

          <Panel className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Target Asset Criticality</div>
                <div className="font-mono text-lg font-semibold text-[#FF3355]">
                  {active.assetCriticality} · {active.targetAsset}
                </div>
              </div>
              <ActionButton
                variant="secondary"
                onClick={() => toast(`Copied mitigation plan for ${active.id} to IR checklist.`, 'success')}
              >
                Add to Containment Plan
              </ActionButton>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-1">
                Attack Path Hypothesis
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {active.hypothesis}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                Supporting Exposure Evidence
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                {active.evidence.map((e) => (
                  <li key={e} className="flex items-start gap-2">
                    <span className="text-[#D946EF]">·</span>
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Recommended Prevention: </span>
              {active.mitigation}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
