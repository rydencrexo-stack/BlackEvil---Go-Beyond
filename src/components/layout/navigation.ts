import {
  Activity,
  AlertTriangle,
  Bot,
  Box,
  Cpu,
  Crosshair,
  Database,
  Eye,
  FileSearch,
  FileText,
  FolderSearch,
  GitBranch,
  Globe,
  LayoutDashboard,
  Link2,
  Lock,
  Network,
  Radar,
  Scale,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import type { NavGroup, RouteId } from '../../types';

export interface NavItem {
  id: RouteId;
  label: string;
  group: NavGroup;
  icon: LucideIcon;
}

export const NAV_GROUPS: NavGroup[] = [
  'Overview',
  'Detection',
  'Intelligence',
  'Investigation',
  'Defence',
  'System',
];

export const NAV_ITEMS: NavItem[] = [
  // Overview
  { id: 'command-centre', label: 'Command Centre', group: 'Overview', icon: LayoutDashboard },
  { id: 'security-overview', label: 'Security Overview', group: 'Overview', icon: Shield },

  // Detection
  { id: 'threat-detection', label: 'Threat Detection', group: 'Detection', icon: ShieldAlert },
  { id: 'anomaly-intelligence', label: 'Anomaly Intelligence', group: 'Detection', icon: Activity },
  { id: 'event-correlation', label: 'Event Correlation', group: 'Detection', icon: Link2 },
  { id: 'attack-chain', label: 'Attack Chain', group: 'Detection', icon: GitBranch },

  // Intelligence
  { id: 'threat-intelligence', label: 'Threat Intelligence', group: 'Intelligence', icon: Globe },
  { id: 'predictive-intelligence', label: 'Predictive Intel', group: 'Intelligence', icon: Radar },
  { id: 'attack-surface', label: 'Attack Surface', group: 'Intelligence', icon: Server },
  { id: 'identity-risk', label: 'Identity Risk', group: 'Intelligence', icon: UserCheck },
  { id: 'intelligence-graph', label: 'Intelligence Graph', group: 'Intelligence', icon: Network },
  { id: 'digital-twin', label: 'Digital Twin Sim', group: 'Intelligence', icon: Box },

  // Investigation
  { id: 'incidents', label: 'Incident Management', group: 'Investigation', icon: AlertTriangle },
  { id: 'digital-forensics', label: 'Digital Forensics', group: 'Investigation', icon: FileSearch },
  { id: 'threat-hunting', label: 'Threat Hunting', group: 'Investigation', icon: Crosshair },
  { id: 'evidence-explorer', label: 'Evidence Explorer', group: 'Investigation', icon: FolderSearch },
  { id: 'ai-assistant', label: 'AI Assistant', group: 'Investigation', icon: Bot },

  // Defence
  { id: 'incident-response', label: 'Incident Response', group: 'Defence', icon: Lock },
  { id: 'soar-workflows', label: 'SOAR Workflows', group: 'Defence', icon: Workflow },
  { id: 'deception', label: 'Deception & Honeypots', group: 'Defence', icon: Eye },
  { id: 'security-posture', label: 'Security Posture', group: 'Defence', icon: ShieldCheck },
  { id: 'compliance', label: 'Compliance Intel', group: 'Defence', icon: Scale },

  // System
  { id: 'log-sources', label: 'Log Sources', group: 'System', icon: Database },
  { id: 'data-pipeline', label: 'Data Pipeline', group: 'System', icon: Cpu },
  { id: 'reports', label: 'Analytics & Reports', group: 'System', icon: FileText },
  { id: 'settings', label: 'Settings', group: 'System', icon: Settings },
];

export function getNavItem(id: RouteId): NavItem {
  return NAV_ITEMS.find((item) => item.id === id) ?? NAV_ITEMS[0];
}
