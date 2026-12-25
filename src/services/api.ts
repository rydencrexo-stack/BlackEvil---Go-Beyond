import { mockEvents } from '../data/mockEvents';
import {
  correlationGroups,
  initialResponseActions,
  intelligenceGraphEntities,
  intelligenceGraphRelations,
  mockIncidents,
  predictivePaths,
  soarWorkflows,
} from '../data/mockIncidents';
import { digitalTwinScenarios, mockAssets, mockHoneypots, mockLogSources } from '../data/mockAssets';
import {
  mockAnomalies,
  mockComplianceControls,
  mockDetections,
  mockEvidence,
  mockIndicators,
  mockReports,
} from '../data/mockThreats';
import { mockIdentities } from '../data/mockIdentities';

/**
 * Frontend API adapter layer designed to swap cleanly to a Python FastAPI backend
 * via `import.meta.env.VITE_API_BASE_URL` without changing page components.
 * Currently serves clearly labelled local simulated demonstration datasets.
 */
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || null,
  mode: import.meta.env.VITE_API_BASE_URL ? 'fastapi' : 'simulated-demo',
};

export const blackevilApi = {
  getEvents: () => mockEvents,
  getIncidents: () => mockIncidents,
  getDetections: () => mockDetections,
  getAnomalies: () => mockAnomalies,
  getCorrelations: () => correlationGroups,
  getGraph: () => ({ entities: intelligenceGraphEntities, relations: intelligenceGraphRelations }),
  getPredictivePaths: () => predictivePaths,
  getIndicators: () => mockIndicators,
  getAssets: () => mockAssets,
  getIdentities: () => mockIdentities,
  getEvidence: () => mockEvidence,
  getResponseActions: () => initialResponseActions,
  getSoarWorkflows: () => soarWorkflows,
  getHoneypots: () => mockHoneypots,
  getComplianceControls: () => mockComplianceControls,
  getLogSources: () => mockLogSources,
  getReports: () => mockReports,
  getDigitalTwinScenarios: () => digitalTwinScenarios,
};
