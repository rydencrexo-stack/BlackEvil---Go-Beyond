import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
  AlertTriangle,
  Cloud,
  Database,
  Globe,
  Laptop,
  Network,
  Server,
  User,
} from 'lucide-react';
import type { AttackStage, GraphEntityType, Severity } from '../../types';
import { cn, severityTextClass } from '../../utils/cn';

const ENTITY_ICONS: Record<GraphEntityType, typeof User> = {
  User,
  Device: Laptop,
  IP: Network,
  Server,
  Database,
  Cloud,
  Domain: Globe,
  Incident: AlertTriangle,
};

const ENTITY_ACCENTS: Record<GraphEntityType, string> = {
  User: '#E11D48',
  Device: '#F59E0B',
  IP: '#FF3355',
  Server: '#D946EF',
  Database: '#E11D48',
  Cloud: '#D946EF',
  Domain: '#F59E0B',
  Incident: '#FF3355',
};

export interface StageNodeData extends Record<string, unknown> {
  stage: AttackStage;
  selected?: boolean;
}

export function AttackStageNode({ data }: NodeProps) {
  const { stage, selected } = data as StageNodeData;
  return (
    <div
      className={cn(
        'w-[228px] rounded-xl border bg-[var(--bg-card)] px-3.5 py-3 text-left transition-colors cursor-pointer',
        selected
          ? 'border-[#E11D48] bg-[var(--bg-card-hover)]'
          : 'border-[var(--border-strong)] hover:border-[#E11D48]/70',
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2 !h-2 !bg-[#E11D48] !border-[var(--bg-card)]"
      />
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
        <span>{stage.stage}</span>
        <span className={severityTextClass(stage.severity)}>{stage.severity}</span>
      </div>
      <div className="mt-1.5 text-[13px] font-semibold text-[var(--text-primary)] leading-snug">
        {stage.title}
      </div>
      <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[11px]">
        <span className="font-mono text-[var(--text-muted)] truncate">{stage.system}</span>
        <span className="font-mono text-[#D946EF] shrink-0">{stage.mitreId}</span>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-[#D946EF] !border-[var(--bg-card)]"
      />
    </div>
  );
}

export interface EntityNodeData extends Record<string, unknown> {
  label: string;
  entityType: GraphEntityType;
  risk: Severity;
  subtitle: string;
  highlighted?: boolean;
}

export function EntityGraphNode({ data }: NodeProps) {
  const { label, entityType, risk, subtitle, highlighted } = data as EntityNodeData;
  const Icon = ENTITY_ICONS[entityType] || Server;
  const color = ENTITY_ACCENTS[entityType] || '#E11D48';

  return (
    <div
      className={cn(
        'w-[196px] rounded-xl border bg-[var(--bg-card)] px-3 py-2.5 text-left transition-colors cursor-pointer',
        highlighted
          ? 'border-[#E11D48] bg-[var(--bg-card-hover)]'
          : 'border-[var(--border-strong)] hover:border-[#D946EF]',
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2 !h-2 !bg-[var(--border-strong)] !border-[var(--bg-card)]"
      />
      <div className="flex items-start gap-2.5">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
          style={{ color }}
        >
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between gap-1">
            <span>{entityType}</span>
            <span className={severityTextClass(risk)}>{risk}</span>
          </div>
          <div className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate mt-0.5">
            {label}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{subtitle}</div>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-[var(--border-strong)] !border-[var(--bg-card)]"
      />
    </div>
  );
}
