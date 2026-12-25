import { ArrowRight } from 'lucide-react';
import { PageHeader, Panel } from '../../components/shared/UI';

const stages = [
  {
    step: '01',
    name: 'Telemetry Ingestion',
    detail: 'Receives JSON, CEF, LEEF, and WinEvent payloads from 8 simulated connectors via future FastAPI ingestion endpoints.',
    throughput: '18,138 epm',
    state: 'Simulated',
  },
  {
    step: '02',
    name: 'Normalization & Parsing',
    detail: 'Maps vendor-specific fields into a unified schema (timestamp, user, host, sourceIp, asset, action, mitreId).',
    throughput: '18,138 epm',
    state: 'Simulated',
  },
  {
    step: '03',
    name: 'Enrichment & IOC Lookup',
    detail: 'Joins identity context, asset criticality tiers, and threat indicator reputation scores before correlation.',
    throughput: '17,980 epm',
    state: 'Simulated',
  },
  {
    step: '04',
    name: 'Anomaly & Correlation Engine',
    detail: 'Compares events to rolling baselines and stitches multi-stage attack chains using shared entity pivots.',
    throughput: '31 anomalies / 24h',
    state: 'Simulated',
  },
  {
    step: '05',
    name: 'Graph & Case Delivery',
    detail: 'Publishes correlated incidents, React Flow entity edges, and approval-gated response recommendations.',
    throughput: '4 active incidents',
    state: 'Simulated',
  },
];

export function DataPipelinePage() {
  return (
    <div className="space-y-2">
      <PageHeader
        kicker="System · Architecture Overview"
        title="Data Pipeline"
        description="End-to-end event processing architecture prepared to connect to a Python FastAPI backend via VITE_API_BASE_URL. Currently operating on local simulated datasets."
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-2">
        {stages.map((st, idx) => (
          <Panel key={st.step} className="flex flex-col justify-between gap-2 relative">
            <div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#E11D48]">Stage {st.step}</span>
                {idx < stages.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] hidden lg:block" />
                )}
              </div>
              <h2 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{st.name}</h2>
              <p className="mt-1.5 text-xs text-[var(--text-muted)] leading-relaxed">{st.detail}</p>
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] text-[11px] font-mono">
              <div className="text-[var(--text-primary)]">{st.throughput}</div>
              <div className="text-[#D946EF] mt-0.5">{st.state}</div>
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="space-y-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          FastAPI Backend Integration Contract
        </h2>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          All frontend pages read exclusively from <code className="font-mono text-[var(--text-primary)]">src/services/api.ts</code>. To connect a future Python FastAPI service, set <code className="font-mono text-[var(--text-primary)]">VITE_API_BASE_URL</code> and map REST responses for the endpoints below.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono min-w-[600px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-sans font-medium text-[var(--text-muted)]">
                <th className="py-2 pr-4">Method &amp; Route</th>
                <th className="py-2 pr-4">Module</th>
                <th className="py-2">Current Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {[
                ['GET /api/v1/events', 'Command Centre, Threat Hunting', 'Local Simulated JSON'],
                ['GET /api/v1/detections', 'Threat Detection', 'Local Simulated JSON'],
                ['GET /api/v1/incidents/{id}/chain', 'Attack Chain Reconstruction', 'Local Simulated JSON'],
                ['GET /api/v1/graph/entities', 'Intelligence Graph', 'Local Simulated JSON'],
                ['POST /api/v1/response/{id}/decision', 'Incident Response / SOAR', 'Local Client State'],
              ].map(([route, mod, mode]) => (
                <tr key={route}>
                  <td className="py-2.5 pr-4 text-[#D946EF]">{route}</td>
                  <td className="py-2.5 pr-4 font-sans text-[var(--text-secondary)]">{mod}</td>
                  <td className="py-2.5 text-[var(--text-muted)]">{mode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
