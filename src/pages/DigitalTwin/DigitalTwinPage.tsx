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
import { ActionButton, PageHeader, Panel, SeverityText } from '../../components/shared/UI';
import { EntityGraphNode } from '../../components/graphs/CustomNodes';
import type { GraphEntityType } from '../../types';

const nodeTypes = { entityNode: EntityGraphNode };

const twinNodesDef: { id: string; label: string; type: GraphEntityType; subtitle: string; x: number; y: number }[] = [
  { id: 'dt-ext', label: 'Internet Adversary', type: 'IP', subtitle: 'Simulated Entry', x: 20, y: 155 },
  { id: 'dt-sso', label: 'SSO-GW-01', type: 'Server', subtitle: 'Identity Gateway', x: 260, y: 70 },
  { id: 'dt-dmz', label: 'DMZ-APP-04', type: 'Server', subtitle: 'Public Web Portal', x: 260, y: 240 },
  { id: 'dt-wkstn', label: 'WKSTN-FIN-014', type: 'Device', subtitle: 'Finance Endpoint', x: 510, y: 70 },
  { id: 'dt-ad', label: 'AD-DC-02', type: 'Server', subtitle: 'Domain Controller', x: 750, y: 70 },
  { id: 'dt-db', label: 'PROD-FIN-SQL01', type: 'Database', subtitle: 'Treasury Database', x: 750, y: 240 },
  { id: 'dt-veeam', label: 'VEEAM-BACKUP-VAULT-01', type: 'Server', subtitle: 'Backup Repo', x: 1000, y: 70 },
  { id: 'dt-s3', label: 's3://aegis-fin-ledger-prod', type: 'Cloud', subtitle: 'Cloud Archive', x: 1000, y: 240 },
];

const twinEdgesDef = [
  { id: 'e-ext-sso', source: 'dt-ext', target: 'dt-sso', label: 'Password Spray' },
  { id: 'e-ext-dmz', source: 'dt-ext', target: 'dt-dmz', label: 'Web Exploit' },
  { id: 'e-sso-wkstn', source: 'dt-sso', target: 'dt-wkstn', label: 'Session Auth' },
  { id: 'e-wkstn-ad', source: 'dt-wkstn', target: 'dt-ad', label: 'GPO Escalation' },
  { id: 'e-ad-db', source: 'dt-ad', target: 'dt-db', label: 'Delegated Access' },
  { id: 'e-ad-veeam', source: 'dt-ad', target: 'dt-veeam', label: 'Backup Admin' },
  { id: 'e-dmz-db', source: 'dt-dmz', target: 'dt-db', label: 'SQL Pivot' },
  { id: 'e-db-s3', source: 'dt-db', target: 'dt-s3', label: 'Staged Upload' },
];

export function DigitalTwinPage() {
  const { toast } = useApp();
  const scenarios = blackevilApi.getDigitalTwinScenarios();
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [simRun, setSimRun] = useState(true);

  const active = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];

  const nodes: Node[] = useMemo(
    () =>
      twinNodesDef.map((n) => {
        const hit = simRun && active.pathNodes.includes(n.id);
        return {
          id: n.id,
          type: 'entityNode',
          position: { x: n.x, y: n.y },
          data: {
            label: n.label,
            entityType: n.type,
            risk: hit ? active.riskLevel : 'Low',
            subtitle: hit ? 'In Simulated Path' : n.subtitle,
            highlighted: hit,
          },
        };
      }),
    [active, simRun],
  );

  const edges: Edge[] = useMemo(
    () =>
      twinEdgesDef.map((e) => {
        const hit = simRun && active.pathEdges.includes(e.id);
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          animated: hit,
          labelStyle: { fill: hit ? '#F8FAFC' : '#64748B', fontSize: 10 },
          labelBgStyle: { fill: '#101116', fillOpacity: 0.9 },
          style: { stroke: hit ? '#E11D48' : '#323546', strokeWidth: hit ? 2 : 1.2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: hit ? '#E11D48' : '#323546' },
        };
      }),
    [active, simRun],
  );

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Intelligence · Safe Sandbox Simulation"
        title="Digital Twin Attack Simulation"
        description="Test hypothetical intrusion scenarios against a fictional corporate twin topology to evaluate blast radius and prioritize defensive controls."
        actions={
          <ActionButton
            variant="primary"
            onClick={() => {
              setSimRun(true);
              toast(`Simulated scenario "${active.name}" executed safely on twin model.`, 'success');
            }}
          >
            Run Simulation
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {scenarios.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => {
              setScenarioId(sc.id);
              setSimRun(true);
            }}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              sc.id === active.id
                ? 'bg-[#E11D48]/10 border-[#E11D48]'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[var(--text-muted)]">{sc.id}</span>
              <SeverityText severity={sc.riskLevel} />
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">{sc.name}</div>
            <div className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
              {sc.entryPoint} → {sc.targetAsset}
            </div>
          </button>
        ))}
      </div>

      <Panel className="p-0 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            Fictional Infrastructure Model · {active.name}
          </span>
          <span className="text-[var(--text-muted)]">Safe simulation · No live systems affected</span>
        </div>
        <div className="h-[390px] bg-[var(--flow-bg)]">
          <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: 0.16 }}>
            <Background color="var(--flow-dot)" gap={20} size={1} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        <Panel>
          <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Scenario Impact</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{active.description}</p>
          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] text-xs text-[#FF3355]">
            {active.estimatedImpact}
          </div>
        </Panel>
        <Panel>
          <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
            Potentially Affected Assets ({active.blastRadiusAssets.length})
          </h3>
          <ul className="space-y-1.5 text-xs font-mono text-[var(--text-secondary)]">
            {active.blastRadiusAssets.map((a) => (
              <li key={a}>· {a}</li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Recommended Controls</h3>
          <ul className="space-y-1.5 text-xs text-[#22C55E]">
            {active.controls.map((c) => (
              <li key={c}>· {c}</li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
