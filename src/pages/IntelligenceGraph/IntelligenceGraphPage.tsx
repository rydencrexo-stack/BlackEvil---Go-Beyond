import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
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

const ALL_TYPES: GraphEntityType[] = [
  'User',
  'Device',
  'IP',
  'Server',
  'Database',
  'Cloud',
  'Domain',
  'Incident',
];

export function IntelligenceGraphPage() {
  const { navigate } = useApp();
  const { entities, relations } = blackevilApi.getGraph();
  const [selectedType, setSelectedType] = useState<'All' | GraphEntityType>('All');
  const [selectedEntityId, setSelectedEntityId] = useState<string>(entities[2].id);

  const visibleIds = useMemo(() => {
    if (selectedType === 'All') return new Set(entities.map((e) => e.id));
    return new Set(entities.filter((e) => e.type === selectedType).map((e) => e.id));
  }, [entities, selectedType]);

  const nodes: Node[] = useMemo(
    () =>
      entities
        .filter((e) => visibleIds.has(e.id))
        .map((e) => ({
          id: e.id,
          type: 'entityNode',
          position: e.position,
          data: {
            label: e.label,
            entityType: e.type,
            risk: e.risk,
            subtitle: e.subtitle,
            highlighted: e.id === selectedEntityId,
          },
        })),
    [entities, visibleIds, selectedEntityId],
  );

  const edges: Edge[] = useMemo(
    () =>
      relations
        .filter((r) => visibleIds.has(r.source) && visibleIds.has(r.target))
        .map((r) => ({
          id: r.id,
          source: r.source,
          target: r.target,
          label: r.label,
          animated: Boolean(r.suspicious),
          labelStyle: { fill: '#C8CBD8', fontSize: 10, fontFamily: 'DM Sans' },
          labelBgStyle: { fill: '#101116', fillOpacity: 0.92 },
          style: { stroke: r.suspicious ? '#E11D48' : '#64748B', strokeWidth: r.suspicious ? 1.8 : 1.3 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: r.suspicious ? '#E11D48' : '#64748B',
          },
        })),
    [relations, visibleIds],
  );

  const selectedEntity = entities.find((e) => e.id === selectedEntityId) ?? entities[0];
  const connectedRelations = relations.filter(
    (r) => r.source === selectedEntity.id || r.target === selectedEntity.id,
  );

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Intelligence · Entity Relationship Map"
        title="Security Intelligence Graph"
        description="Interactive graph linking users, devices, IP addresses, servers, databases, cloud resources, domains, and security incidents. Filter entity types or click any node to inspect relationships."
        actions={
          <ActionButton variant="primary" onClick={() => navigate('attack-chain')}>
            Open Attack Chain
          </ActionButton>
        }
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {(['All', ...ALL_TYPES] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSelectedType(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              selectedType === t
                ? 'bg-[#E11D48] text-white border-[#E11D48]'
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-9 p-0 overflow-hidden">
          <div className="h-[520px] bg-[var(--flow-bg)]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.14 }}
              onNodeClick={(_, node) => setSelectedEntityId(node.id)}
            >
              <Background color="var(--flow-dot)" gap={20} size={1} />
              <MiniMap
                nodeColor="#E11D48"
                maskColor="rgba(8, 9, 13, 0.72)"
                style={{ backgroundColor: '#101116', border: '1px solid #232531' }}
              />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
        </Panel>

        <Panel className="xl:col-span-3 flex flex-col gap-2">
          <div className="pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">{selectedEntity.type}</span>
              <SeverityText severity={selectedEntity.risk} />
            </div>
            <h2 className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)] break-all">
              {selectedEntity.label}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{selectedEntity.subtitle}</p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {Object.entries(selectedEntity.details).map(([k, v]) => (
              <div key={k} className="py-2 flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">{k}</span>
                <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
              Connected Relationships ({connectedRelations.length})
            </h3>
            <div className="space-y-1.5 text-[11px]">
              {connectedRelations.map((r) => {
                const peerId = r.source === selectedEntity.id ? r.target : r.source;
                const peer = entities.find((e) => e.id === peerId);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedEntityId(peerId)}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                  >
                    <div className={r.suspicious ? 'text-[#FF3355] font-medium' : 'text-[var(--text-muted)]'}>
                      {r.label}
                    </div>
                    <div className="font-mono text-[var(--text-primary)] truncate mt-0.5">
                      {peer?.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
