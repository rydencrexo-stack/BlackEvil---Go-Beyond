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
import {
  ActionButton,
  DetailDrawer,
  PageHeader,
  Panel,
  SegmentedTabs,
  SeverityText,
} from '../../components/shared/UI';
import { AttackStageNode } from '../../components/graphs/CustomNodes';
import type { AttackStage } from '../../types';

const nodeTypes = {
  attackStage: AttackStageNode,
};

export function AttackChainPage() {
  const { navigate } = useApp();
  const incident = blackevilApi.getIncidents()[0];
  const stages = incident.attackStages;

  const [viewMode, setViewMode] = useState<'graph' | 'timeline'>('graph');
  const [selectedStage, setSelectedStage] = useState<AttackStage | null>(null);

  const nodes: Node[] = useMemo(
    () =>
      stages.map((st, idx) => ({
        id: st.id,
        type: 'attackStage',
        position: {
          x: (idx % 4) * 285 + 20,
          y: Math.floor(idx / 4) * 185 + 30,
        },
        data: {
          stage: st,
          selected: selectedStage?.id === st.id,
        },
      })),
    [stages, selectedStage],
  );

  const edges: Edge[] = useMemo(
    () =>
      stages.slice(0, -1).map((st, idx) => ({
        id: `edge-${st.id}-${stages[idx + 1].id}`,
        source: st.id,
        target: stages[idx + 1].id,
        animated: true,
        label: `+${stages[idx + 1].riskContribution} risk`,
        labelStyle: { fill: '#858797', fontSize: 10, fontFamily: 'IBM Plex Mono' },
        labelBgStyle: { fill: '#101116', fillOpacity: 0.9 },
        style: { stroke: idx >= 3 ? '#E11D48' : '#D946EF', strokeWidth: 1.8 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: idx >= 3 ? '#E11D48' : '#D946EF',
        },
      })),
    [stages],
  );

  return (
    <div className="space-y-2">
      <PageHeader
        kicker={`Detection · ${incident.id}`}
        title="Attack Chain Reconstruction"
        description="Interactive seven-stage intrusion lineage reconstructing how isolated events escalated from initial password spraying to staged database exfiltration. Click any stage node for supporting evidence."
        actions={
          <>
            <SegmentedTabs
              value={viewMode}
              onChange={setViewMode}
              options={[
                { id: 'graph', label: 'Graph View' },
                { id: 'timeline', label: 'Timeline View' },
              ]}
            />
            <ActionButton variant="primary" onClick={() => navigate('predictive-intelligence')}>
              Predict Next Moves
            </ActionButton>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
        <Panel className="p-4">
          <div className="text-[var(--text-muted)]">Incident Risk Score</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#FF3355] tabular-nums">
            {incident.riskScore} / 100
          </div>
        </Panel>
        <Panel className="p-4">
          <div className="text-[var(--text-muted)]">Stages Reconstructed</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
            {stages.length}
          </div>
        </Panel>
        <Panel className="p-4">
          <div className="text-[var(--text-muted)]">Primary Identities</div>
          <div className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)] truncate">
            {incident.affectedIdentities.join(', ')}
          </div>
        </Panel>
        <Panel className="p-4">
          <div className="text-[var(--text-muted)]">Elapsed Intrusion Window</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#D946EF] tabular-nums">
            43 min
          </div>
        </Panel>
      </div>

      {viewMode === 'graph' ? (
        <Panel className="p-0 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[var(--text-primary)]">
              Interactive Kill-Chain Topology · {incident.title}
            </span>
            <span className="text-[var(--text-muted)]">
              Drag to pan · Scroll to zoom · Click node to inspect evidence
            </span>
          </div>
          <div className="h-[460px] w-full bg-[var(--flow-bg)]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.16 }}
              onNodeClick={(_, node) => {
                const st = stages.find((s) => s.id === node.id);
                if (st) setSelectedStage(st);
              }}
            >
              <Background color="var(--flow-dot)" gap={20} size={1} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
        </Panel>
      ) : (
        <Panel>
          <div className="divide-y divide-[var(--border-subtle)]">
            {stages.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStage(st)}
                className="w-full text-left py-4 flex flex-col md:flex-row md:items-center gap-2 hover:bg-[var(--bg-card-hover)] px-3 -mx-3 rounded-lg transition-colors cursor-pointer"
              >
                <div className="w-36 shrink-0">
                  <div className="font-mono text-xs text-[#E11D48]">{st.stage}</div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                    {st.timestamp}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{st.title}</span>
                    <span className="font-mono text-xs text-[#D946EF]">{st.mitreId}</span>
                    <SeverityText severity={st.severity} />
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">{st.summary}</p>
                </div>
                <div className="md:text-right shrink-0 font-mono text-xs text-[var(--text-secondary)]">
                  <div>{st.system}</div>
                  <div className="text-[11px] text-[#FF3355] mt-0.5">+{st.riskContribution} risk</div>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      )}

      <DetailDrawer
        open={Boolean(selectedStage)}
        onClose={() => setSelectedStage(null)}
        title={selectedStage ? `${selectedStage.stage}: ${selectedStage.title}` : ''}
        subtitle={selectedStage ? `${selectedStage.mitreId} · ${selectedStage.timestamp}` : ''}
      >
        {selectedStage && (
          <>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {selectedStage.summary}
            </p>
            <div className="divide-y divide-[var(--border-subtle)] text-xs border-y border-[var(--border-subtle)]">
              {[
                ['Severity', selectedStage.severity],
                ['MITRE Tactic', selectedStage.mitreTactic],
                ['MITRE Technique', selectedStage.mitreId],
                ['Affected Account', selectedStage.account],
                ['Affected System', selectedStage.system],
                ['Source IP', selectedStage.sourceIp],
                ['Risk Contribution', `+${selectedStage.riskContribution} pts`],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                Supporting Evidence (Simulated)
              </h3>
              <ul className="space-y-1.5 text-xs font-mono text-[var(--text-muted)]">
                {selectedStage.evidence.map((ev) => (
                  <li key={ev} className="flex items-start gap-2">
                    <span className="text-[#E11D48]">·</span>
                    <span>{ev}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <ActionButton
                variant="primary"
                onClick={() => {
                  setSelectedStage(null);
                  navigate('incident-response');
                }}
              >
                Review Response Actions
              </ActionButton>
              <ActionButton
                variant="secondary"
                onClick={() => {
                  setSelectedStage(null);
                  navigate('digital-forensics');
                }}
              >
                Open Forensic Vault
              </ActionButton>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}
