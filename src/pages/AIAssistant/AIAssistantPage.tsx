import { useState } from 'react';
import { Send } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ActionButton, PageHeader, Panel } from '../../components/shared/UI';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  evidenceRefs?: string[];
}

const SUGGESTED_QUESTIONS = [
  'Why was this incident classified as critical?',
  'Which systems are associated with this attack?',
  'What events support this detection?',
  'What could be the next possible attack path?',
  'Which identities are at risk?',
  'What defensive actions should be considered?',
  'Summarize this investigation.',
];

function buildSimulatedReply(prompt: string): { text: string; refs: string[] } {
  const q = prompt.toLowerCase();
  if (q.includes('critical') || q.includes('why')) {
    return {
      text: 'INC-2026-0412 is rated Critical (risk score 96/100) because the simulated telemetry links seven sequential stages culminating in a 248,910-row treasury table dump and a 4.21 GB outbound S3 archive upload via an escalated service account.',
      refs: ['EVT-90411', 'EVT-90412', 'DET-7804'],
    };
  }
  if (q.includes('system') || q.includes('asset')) {
    return {
      text: 'Five simulated systems participate in INC-2026-0412: SSO-GW-01 (initial authentication), WKSTN-FIN-014 (PowerShell staging), AD-DC-02 (GPO delegation edit), PROD-FIN-SQL01 (treasury dump), and s3://aegis-fin-ledger-prod (cloud staging bucket).',
      refs: ['AST-01', 'AST-02', 'AST-03', 'AST-04'],
    };
  }
  if (q.includes('event') || q.includes('support')) {
    return {
      text: 'Key correlated evidence includes 1,420 password spray failures from Tor exit 185.220.101.47 (EVT-90406), impossible travel MFA acceptance (EVT-90407), winword-spawned encoded PowerShell (EVT-90408), Kerberos delegation modification (EVT-90409), and bulk PutObject upload (EVT-90412).',
      refs: ['EVT-90406', 'EVT-90407', 'EVT-90408', 'EVT-90409', 'EVT-90412'],
    };
  }
  if (q.includes('next') || q.includes('path') || q.includes('predict')) {
    return {
      text: 'Hypothetical projection (not confirmed): If svc-db-backup retains delegated rights, the highest-confidence next path targets VEEAM-BACKUP-VAULT-01 (78% confidence) or cross-account billing roles via embedded credentials (64% confidence).',
      refs: ['PRED-01', 'PRED-02'],
    };
  }
  if (q.includes('identit') || q.includes('account') || q.includes('risk')) {
    return {
      text: 'Highest-risk simulated identities are svc-db-backup (score 97, active delegation abuse), Marcus Keller (score 94, MFA fatigue bypass), admin-legacy (score 84, dormant VPN attempt), and Dev Patel (score 71, unapproved IAM inline policy).',
      refs: ['IDN-01', 'IDN-02', 'IDN-04', 'IDN-03'],
    };
  }
  if (q.includes('action') || q.includes('defen') || q.includes('mitigat')) {
    return {
      text: 'Recommended simulated response steps queued for analyst approval: (1) suspend m.keller sessions, (2) revoke svc-db-backup delegation on AD-DC-02, (3) isolate WKSTN-FIN-014 from the corporate VLAN, and (4) maintain blocks on 185.220.101.47 and cdn-sync-update[.]xyz.',
      refs: ['ACT-301', 'ACT-302', 'ACT-303', 'ACT-304'],
    };
  }
  return {
    text: 'Investigation summary (simulated): Over a 43-minute window, an external Tor exit sprayed finance credentials, bypassed MFA for m.keller, executed encoded PowerShell on WKSTN-FIN-014, escalated svc-db-backup on AD-DC-02, dumped treasury tables from PROD-FIN-SQL01, and staged 4.21 GB to S3. Volatile memory and pgAudit evidence are preserved.',
    refs: ['INC-2026-0412', 'EVD-201', 'EVD-202'],
  };
}

export function AIAssistantPage() {
  const { navigate } = useApp();
  const incident = blackevilApi.getIncidents()[0];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Simulated Investigation Assistant ready. Select a prompt below or type a question about INC-2026-0412. Responses are generated locally from sample evidence until a backend AI API is connected.',
      evidenceRefs: ['INC-2026-0412', 'EVD-201', 'EVD-202'],
    },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = (text?: string) => {
    const prompt = (text ?? input).trim();
    if (!prompt) return;
    const reply = buildSimulatedReply(prompt);
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: 'user', text: prompt },
      { id: Date.now() + 1, role: 'assistant', text: reply.text, evidenceRefs: reply.refs },
    ]);
    setInput('');
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Investigation · Simulated Assistant"
        title="AI Investigation Assistant"
        description="Structured analyst copilot interface grounded in local incident context. Responses are clearly simulated client-side demonstrations until connected to a server-side AI backend."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-8 flex flex-col min-h-[540px] p-0 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Context: {incident.id} · {incident.title}
            </span>
            <span className="text-[#D946EF] font-mono">Simulated Response Mode</span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'ml-auto bg-[#E11D48] text-white'
                    : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <p>{msg.text}</p>
                {msg.evidenceRefs && (
                  <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex flex-wrap gap-x-2 gap-y-1 text-[11px] font-mono text-[var(--text-muted)]">
                    <span>Refs:</span>
                    {msg.evidenceRefs.map((ref) => (
                      <span key={ref} className="text-[#D946EF]">{ref}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[#E11D48]/60 text-[11px] text-[var(--text-secondary)] cursor-pointer transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about severity, affected systems, evidence, or next steps..."
                className="flex-1 px-3.5 py-2.5 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
              />
              <ActionButton variant="primary" onClick={() => sendMessage()}>
                <Send className="w-3.5 h-3.5" />
                Send
              </ActionButton>
            </div>
          </div>
        </Panel>

        <div className="xl:col-span-4 space-y-4">
          <Panel className="space-y-2 text-xs">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Incident Context</h3>
            <div className="divide-y divide-[var(--border-subtle)]">
              {[
                ['Case ID', incident.id],
                ['Severity', incident.severity],
                ['Risk Score', `${incident.riskScore} / 100`],
                ['Assigned Analyst', incident.assignee],
                ['Reconstructed Stages', `${incident.attackStages.length} stages`],
                ['Alert Count', `${incident.alertCount} correlated`],
              ].map(([k, v]) => (
                <div key={k} className="py-2 flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)]">{v}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <ActionButton variant="secondary" onClick={() => navigate('attack-chain')} className="w-full">
                Inspect Attack Chain
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => navigate('incident-response')} className="w-full">
                Review Containment Queue
              </ActionButton>
            </div>
          </Panel>

          <Panel className="space-y-2 text-xs">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Investigation Summary</h3>
            <p className="text-[var(--text-muted)] leading-relaxed">{incident.summary}</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
