export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export type RouteId =
  | 'command-centre'
  | 'security-overview'
  | 'threat-detection'
  | 'anomaly-intelligence'
  | 'event-correlation'
  | 'attack-chain'
  | 'threat-intelligence'
  | 'predictive-intelligence'
  | 'attack-surface'
  | 'identity-risk'
  | 'intelligence-graph'
  | 'digital-twin'
  | 'incidents'
  | 'digital-forensics'
  | 'threat-hunting'
  | 'evidence-explorer'
  | 'ai-assistant'
  | 'incident-response'
  | 'soar-workflows'
  | 'deception'
  | 'security-posture'
  | 'compliance'
  | 'log-sources'
  | 'data-pipeline'
  | 'reports'
  | 'settings';

export type NavGroup =
  | 'Overview'
  | 'Detection'
  | 'Intelligence'
  | 'Investigation'
  | 'Defence'
  | 'System';

export interface SecurityEvent {
  id: string;
  timestamp: string;
  source: 'Okta IAM' | 'EDR CrowdStrike' | 'Windows AD' | 'AWS CloudTrail' | 'PostgreSQL Audit' | 'Firewall PaloAlto' | 'DNS Sensor' | 'Honeypot Net';
  entity: string;
  user: string;
  host: string;
  sourceIp: string;
  eventType: string;
  severity: Severity;
  status: 'Detected' | 'Correlated' | 'Investigating' | 'Blocked' | 'Logged';
  mitreId: string;
  mitreTactic: string;
  incidentId?: string;
  summary: string;
}

export interface ThreatDetection {
  id: string;
  title: string;
  severity: Severity;
  confidence: number;
  source: string;
  identity: string;
  asset: string;
  mitreId: string;
  mitreTechnique: string;
  timestamp: string;
  status: 'Open' | 'Investigating' | 'Escalated' | 'Resolved';
  incidentId?: string;
  assignedTo?: string;
  explanation: string;
  relatedEventIds: string[];
  recommendedAction: string;
}

export interface AnomalyRecord {
  id: string;
  category: 'Login Activity' | 'Resource Access' | 'Privilege Change' | 'Endpoint' | 'Network';
  title: string;
  entity: string;
  user: string;
  anomalyScore: number;
  confidence: number;
  baselineValue: string;
  observedValue: string;
  timestamp: string;
  severity: Severity;
  explanation: string;
  evidence: string[];
  series: { hour: string; baseline: number; observed: number }[];
}

export interface AttackStage {
  id: string;
  order: number;
  stage: string;
  title: string;
  timestamp: string;
  account: string;
  system: string;
  mitreId: string;
  mitreTactic: string;
  riskContribution: number;
  severity: Severity;
  summary: string;
  evidence: string[];
  sourceIp: string;
}

export interface CorrelationGroup {
  id: string;
  title: string;
  incidentId: string;
  pivotType: 'Identity' | 'IP Address' | 'Device' | 'Host' | 'Cloud Resource' | 'Database';
  pivotValue: string;
  correlationConfidence: number;
  threatSeverity: Severity;
  eventCount: number;
  timeWindow: string;
  relatedEventIds: string[];
  rationale: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: Severity;
  status: 'Active' | 'Contained' | 'Investigating' | 'Closed';
  assignee: string;
  createdAt: string;
  updatedAt: string;
  affectedAssets: string[];
  affectedIdentities: string[];
  mitreTactics: string[];
  alertCount: number;
  summary: string;
  riskScore: number;
  attackStages: AttackStage[];
}

export type GraphEntityType =
  | 'User'
  | 'Device'
  | 'IP'
  | 'Server'
  | 'Database'
  | 'Cloud'
  | 'Domain'
  | 'Incident';

export interface GraphEntity {
  id: string;
  label: string;
  type: GraphEntityType;
  risk: Severity;
  subtitle: string;
  details: Record<string, string>;
  position: { x: number; y: number };
}

export interface GraphRelation {
  id: string;
  source: string;
  target: string;
  label: string;
  suspicious?: boolean;
}

export interface PredictivePath {
  id: string;
  title: string;
  sourceStage: string;
  targetAsset: string;
  assetCriticality: 'Critical' | 'High' | 'Medium';
  confidence: number;
  hypothesis: string;
  evidence: string[];
  mitigation: string;
  steps: { id: string; label: string; kind: 'current' | 'pivot' | 'target'; mitreId: string }[];
}

export interface ThreatIndicator {
  id: string;
  value: string;
  type: 'IPv4' | 'Domain' | 'SHA-256';
  reputation: 'Malicious' | 'Suspicious' | 'Monitored';
  score: number;
  category: string;
  feed: string;
  firstSeen: string;
  lastSeen: string;
  mitreId: string;
  relatedIncidents: string[];
  context: string;
}

export interface EnterpriseAsset {
  id: string;
  name: string;
  type: 'Server' | 'Endpoint' | 'Database' | 'Cloud' | 'Gateway';
  zone: 'External' | 'DMZ' | 'Internal' | 'Cloud';
  ip: string;
  os: string;
  owner: string;
  criticality: 'Critical' | 'High' | 'Medium' | 'Low';
  exposureRisk: number;
  exposedServices: string[];
  misconfigurations: string[];
  cveCount: number;
  status: 'Healthy' | 'Exposed' | 'Compromised' | 'Isolated';
}

export interface IdentityProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  accountType: 'Human' | 'Service Account' | 'Privileged Admin';
  riskScore: number;
  status: 'High Risk' | 'Elevated' | 'Dormant' | 'Normal';
  suspiciousLogins: number;
  newDevices: number;
  privilegeChanges: number;
  abnormalAccess: number;
  lastActive: string;
  mfaStatus: 'Enforced' | 'Weak' | 'Bypassed';
  recentEvents: { timestamp: string; action: string; resource: string; risk: Severity }[];
}

export interface ForensicEvidence {
  id: string;
  title: string;
  incidentId: string;
  type: 'Memory Dump' | 'Disk Image' | 'Auth Log' | 'PCAP' | 'Database Audit' | 'Registry Hive';
  asset: string;
  collectedAt: string;
  collector: string;
  size: string;
  sha256: string;
  integrity: 'Verified' | 'Pending Check';
  custodyHistory: { timestamp: string; actor: string; action: string; location: string }[];
  metadata: Record<string, string>;
  notes: string;
}

export interface ResponseAction {
  id: string;
  incidentId: string;
  title: string;
  category: 'Identity' | 'Endpoint' | 'Network' | 'Privilege' | 'Forensics';
  target: string;
  severity: Severity;
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Simulated Complete';
  recommendedBy: string;
  impact: string;
  rationale: string;
  updatedAt: string;
}

export interface SoarWorkflow {
  id: string;
  name: string;
  trigger: string;
  status: 'Active' | 'Paused' | 'Draft';
  steps: string[];
  runsLast30d: number;
  avgExecutionSec: number;
  lastRun: string;
}

export interface HoneypotAsset {
  id: string;
  name: string;
  type: 'Decoy SSH' | 'Decoy DB' | 'Canary Cred' | 'Decoy SMB' | 'Decoy Admin Panel';
  ip: string;
  zone: string;
  status: 'Armed' | 'Triggered';
  interactions24h: number;
  lastInteraction: string;
  lastSourceIp: string;
  threatCategory: string;
  recentLogs: { timestamp: string; sourceIp: string; action: string; payload: string }[];
}

export interface ComplianceControl {
  id: string;
  framework: 'NIST CSF' | 'ISO 27001';
  domain: string;
  controlId: string;
  title: string;
  status: 'Compliant' | 'Partial' | 'Gap';
  coverage: number;
  owner: string;
  lastReviewed: string;
}

export interface LogSource {
  id: string;
  name: string;
  category: string;
  vendor: string;
  status: 'Connected' | 'Delayed' | 'Paused';
  eventsPerMin: number;
  lastIngest: string;
  retentionDays: number;
  format: string;
}

export interface ReportItem {
  id: string;
  title: string;
  type: 'Incident' | 'Threat Summary' | 'Attack Chain' | 'Forensic' | 'Security Posture' | 'Detection Performance';
  generatedAt: string;
  author: string;
  period: string;
  summary: string;
  metrics: { label: string; value: string }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  severity: Severity;
  read: boolean;
  targetRoute: RouteId;
}

export interface DigitalTwinScenario {
  id: string;
  name: string;
  description: string;
  entryPoint: string;
  targetAsset: string;
  riskLevel: Severity;
  blastRadiusAssets: string[];
  pathNodes: string[];
  pathEdges: string[];
  controls: string[];
  estimatedImpact: string;
}
