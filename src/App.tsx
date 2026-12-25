import React, { Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/Login/LoginPage';
import { CommandCentrePage } from './pages/Dashboard/CommandCentrePage';

const SecurityOverviewPage = React.lazy(() =>
  import('./pages/Dashboard/SecurityOverviewPage').then((m) => ({ default: m.SecurityOverviewPage })),
);
const ThreatDetectionPage = React.lazy(() =>
  import('./pages/ThreatDetection/ThreatDetectionPage').then((m) => ({ default: m.ThreatDetectionPage })),
);
const AnomalyIntelligencePage = React.lazy(() =>
  import('./pages/AnomalyIntelligence/AnomalyIntelligencePage').then((m) => ({ default: m.AnomalyIntelligencePage })),
);
const EventCorrelationPage = React.lazy(() =>
  import('./pages/EventCorrelation/EventCorrelationPage').then((m) => ({ default: m.EventCorrelationPage })),
);
const AttackChainPage = React.lazy(() =>
  import('./pages/AttackReconstruction/AttackChainPage').then((m) => ({ default: m.AttackChainPage })),
);
const ThreatIntelligencePage = React.lazy(() =>
  import('./pages/ThreatIntelligence/ThreatIntelligencePage').then((m) => ({ default: m.ThreatIntelligencePage })),
);
const PredictiveIntelligencePage = React.lazy(() =>
  import('./pages/PredictiveIntelligence/PredictiveIntelligencePage').then((m) => ({ default: m.PredictiveIntelligencePage })),
);
const AttackSurfacePage = React.lazy(() =>
  import('./pages/AttackSurface/AttackSurfacePage').then((m) => ({ default: m.AttackSurfacePage })),
);
const IdentityRiskPage = React.lazy(() =>
  import('./pages/IdentityRisk/IdentityRiskPage').then((m) => ({ default: m.IdentityRiskPage })),
);
const IntelligenceGraphPage = React.lazy(() =>
  import('./pages/IntelligenceGraph/IntelligenceGraphPage').then((m) => ({ default: m.IntelligenceGraphPage })),
);
const DigitalTwinPage = React.lazy(() =>
  import('./pages/DigitalTwin/DigitalTwinPage').then((m) => ({ default: m.DigitalTwinPage })),
);
const IncidentsPage = React.lazy(() =>
  import('./pages/IncidentManagement/IncidentsPage').then((m) => ({ default: m.IncidentsPage })),
);
const DigitalForensicsPage = React.lazy(() =>
  import('./pages/DigitalForensics/DigitalForensicsPage').then((m) => ({ default: m.DigitalForensicsPage })),
);
const ThreatHuntingPage = React.lazy(() =>
  import('./pages/ThreatHunting/ThreatHuntingPage').then((m) => ({ default: m.ThreatHuntingPage })),
);
const AIAssistantPage = React.lazy(() =>
  import('./pages/AIAssistant/AIAssistantPage').then((m) => ({ default: m.AIAssistantPage })),
);
const IncidentResponsePage = React.lazy(() =>
  import('./pages/IncidentResponse/IncidentResponsePage').then((m) => ({ default: m.IncidentResponsePage })),
);
const SoarWorkflowsPage = React.lazy(() =>
  import('./pages/IncidentResponse/SoarWorkflowsPage').then((m) => ({ default: m.SoarWorkflowsPage })),
);
const DeceptionPage = React.lazy(() =>
  import('./pages/Deception/DeceptionPage').then((m) => ({ default: m.DeceptionPage })),
);
const SecurityPosturePage = React.lazy(() =>
  import('./pages/SecurityPosture/SecurityPosturePage').then((m) => ({ default: m.SecurityPosturePage })),
);
const CompliancePage = React.lazy(() =>
  import('./pages/Compliance/CompliancePage').then((m) => ({ default: m.CompliancePage })),
);
const LogSourcesPage = React.lazy(() =>
  import('./pages/Settings/LogSourcesPage').then((m) => ({ default: m.LogSourcesPage })),
);
const DataPipelinePage = React.lazy(() =>
  import('./pages/Settings/DataPipelinePage').then((m) => ({ default: m.DataPipelinePage })),
);
const ReportsPage = React.lazy(() =>
  import('./pages/Reports/ReportsPage').then((m) => ({ default: m.ReportsPage })),
);
const SettingsPage = React.lazy(() =>
  import('./pages/Settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function RouteSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-14 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]" />
    </div>
  );
}

function ActiveView() {
  const { user, route } = useApp();

  if (!user) {
    return <LoginPage />;
  }

  let page: React.ReactNode;
  switch (route) {
    case 'command-centre':
      page = <CommandCentrePage />;
      break;
    case 'security-overview':
      page = <SecurityOverviewPage />;
      break;
    case 'threat-detection':
      page = <ThreatDetectionPage />;
      break;
    case 'anomaly-intelligence':
      page = <AnomalyIntelligencePage />;
      break;
    case 'event-correlation':
      page = <EventCorrelationPage />;
      break;
    case 'attack-chain':
      page = <AttackChainPage />;
      break;
    case 'threat-intelligence':
      page = <ThreatIntelligencePage />;
      break;
    case 'predictive-intelligence':
      page = <PredictiveIntelligencePage />;
      break;
    case 'attack-surface':
      page = <AttackSurfacePage />;
      break;
    case 'identity-risk':
      page = <IdentityRiskPage />;
      break;
    case 'intelligence-graph':
      page = <IntelligenceGraphPage />;
      break;
    case 'digital-twin':
      page = <DigitalTwinPage />;
      break;
    case 'incidents':
      page = <IncidentsPage />;
      break;
    case 'digital-forensics':
      page = <DigitalForensicsPage mode="forensics" />;
      break;
    case 'evidence-explorer':
      page = <DigitalForensicsPage mode="explorer" />;
      break;
    case 'threat-hunting':
      page = <ThreatHuntingPage />;
      break;
    case 'ai-assistant':
      page = <AIAssistantPage />;
      break;
    case 'incident-response':
      page = <IncidentResponsePage />;
      break;
    case 'soar-workflows':
      page = <SoarWorkflowsPage />;
      break;
    case 'deception':
      page = <DeceptionPage />;
      break;
    case 'security-posture':
      page = <SecurityPosturePage />;
      break;
    case 'compliance':
      page = <CompliancePage />;
      break;
    case 'log-sources':
      page = <LogSourcesPage />;
      break;
    case 'data-pipeline':
      page = <DataPipelinePage />;
      break;
    case 'reports':
      page = <ReportsPage />;
      break;
    case 'settings':
      page = <SettingsPage />;
      break;
    default:
      page = <CommandCentrePage />;
  }

  return (
    <AppShell>
      <Suspense fallback={<RouteSkeleton />}>{page}</Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <ActiveView />
      </AppProvider>
    </MotionConfig>
  );
}
