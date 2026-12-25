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
import {
  DetailDrawer,
  KpiCard,
  PageHeader,
  Panel,
  SegmentedTabs,
  SeverityText,
} from '../../components/shared/UI';
import { EntityGraphNode } from '../../components/graphs/CustomNodes';
import type { EnterpriseAsset } from '../../types';

const nodeTypes = { entityNode: EntityGraphNode };

export function AttackSurfacePage() {
  const assets = blackevilApi.getAssets();
  const [zone, setZone] = useState<'All' | 'External' | 'DMZ' | 'Internal' | 'Cloud'>('All');
  const [selected, setSelected] = useState<EnterpriseAsset | null>(null);

  const visible = useMemo(
    () => (zone === 'All' ? assets : assets.filter((a) => a.zone === zone)),
    [assets, zone],
  );

  const nodes: Node[] = useMemo(
    () =>
      assets.slice(0, 6).map((a, idx) => ({
        id: a.id,
        type: 'entityNode',
        position: {
          x: a.zone === 'External' ? 20 : a.zone === 'DMZ' ? 270 : a.zone === 'Cloud' ? 760 : 520,
          y: (idx % 3) * 125 + 25,
        },
        data: {
          label: a.name,
          entityType: a.type === 'Gateway' ? 'IP' : a.type === 'Endpoint' ? 'Device' : a.type,
          risk: a.exposureRisk >= 80 ? 'Critical' : a.exposureRisk >= 65 ? 'High' : 'Medium',
          subtitle: `${a.zone} · Risk ${a.exposureRisk}`,
        },
      })),
    [assets],
  );

  const edges: Edge[] = [
    { id: 'as-1', source: 'AST-06', target: 'AST-03', label: 'Authenticates', style: { stroke: '#E11D48' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#E11D48' } },
    { id: 'as-2', source: 'AST-03', target: 'AST-02', label: 'Domain Auth', style: { stroke: '#D946EF' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#D946EF' } },
    { id: 'as-3', source: 'AST-02', target: 'AST-01', label: 'Delegation', style: { stroke: '#E11D48' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#E11D48' } },
    { id: 'as-4', source: 'AST-01', target: 'AST-04', label: 'S3 Export', style: { stroke: '#E11D48' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#E11D48' } },
    { id: 'as-5', source: 'AST-05', target: 'AST-01', label: 'API Route', style: { stroke: '#64748B' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#64748B' } },
  ];

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Intelligence · Exposure Inventory"
        title="Attack Surface Intelligence"
        description="Monitor external, DMZ, internal, and cloud assets alongside exposed services, configuration drift, and vulnerability indicators."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiCard label="Mapped Key Assets" value={assets.length} meta="Across 4 network zones" />
        <KpiCard label="Compromised" value={assets.filter((a) => a.status === 'Compromised').length} meta="Linked to INC-2026-0412" accent="crimson" />
        <KpiCard label="Exposed Services" value={assets.reduce((acc, a) => acc + a.exposedServices.length, 0)} meta="Active listening endpoints" accent="warning" />
        <KpiCard label="Open CVEs" value={assets.reduce((acc, a) => acc + a.cveCount, 0)} meta="Prioritized for patching" accent="magenta" />
      </div>

      <Panel className="p-0 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
          Asset Exposure Relationship Map
        </div>
        <div className="h-[340px] bg-[var(--flow-bg)]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            onNodeClick={(_, node) => {
              const found = assets.find((a) => a.id === node.id);
              if (found) setSelected(found);
            }}
          >
            <Background color="var(--flow-dot)" gap={20} size={1} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      </Panel>

      <Panel>
        <div className="mb-4">
          <SegmentedTabs
            value={zone}
            onChange={setZone}
            options={[
              { id: 'All', label: 'All Zones', count: assets.length },
              { id: 'External', label: 'External' },
              { id: 'DMZ', label: 'DMZ' },
              { id: 'Internal', label: 'Internal' },
              { id: 'Cloud', label: 'Cloud' },
            ]}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                <th className="py-2.5 pr-4">Asset</th>
                <th className="py-2.5 pr-4">Zone</th>
                <th className="py-2.5 pr-4">IP / Location</th>
                <th className="py-2.5 pr-4">Criticality</th>
                <th className="py-2.5 pr-4">Exposure Risk</th>
                <th className="py-2.5 pr-4">CVEs</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {visible.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => setSelected(a)}
                  className="hover:bg-[var(--bg-card-hover)] cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4">
                    <div className="font-mono font-medium text-[var(--text-primary)]">{a.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{a.os}</div>
                  </td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{a.zone}</td>
                  <td className="py-3 pr-4 font-mono text-[var(--text-muted)]">{a.ip}</td>
                  <td className="py-3 pr-4"><SeverityText severity={a.criticality} /></td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-[#FF3355]">{a.exposureRisk}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-[var(--text-primary)]">{a.cveCount}</td>
                  <td className="py-3 text-right text-[var(--text-secondary)]">{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.type} · ${selected.zone} · ${selected.ip}` : ''}
      >
        {selected && (
          <>
            <div className="divide-y divide-[var(--border-subtle)] text-xs border-y border-[var(--border-subtle)]">
              {[
                ['Owner', selected.owner],
                ['Operating System', selected.os],
                ['Criticality', selected.criticality],
                ['Exposure Risk Score', `${selected.exposureRisk} / 100`],
                ['Vulnerability Count', String(selected.cveCount)],
                ['Status', selected.status],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)]">{v}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Exposed Services</h3>
              <ul className="space-y-1 text-xs font-mono text-[var(--text-muted)]">
                {selected.exposedServices.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">Misconfigurations</h3>
              <ul className="space-y-1.5 text-xs text-[#F59E0B]">
                {selected.misconfigurations.map((m) => (
                  <li key={m}>· {m}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </DetailDrawer>
    </div>
  );
}
