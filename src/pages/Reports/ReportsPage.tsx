import { Download, FileText } from 'lucide-react';
import { blackevilApi } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ActionButton, PageHeader, Panel } from '../../components/shared/UI';
import { downloadCsv, downloadHtmlReport } from '../../utils/export';
import type { ReportItem } from '../../types';

export function ReportsPage() {
  const { toast } = useApp();
  const reports = blackevilApi.getReports();

  const handleExportCsv = (rpt: ReportItem) => {
    downloadCsv(
      `${rpt.id.toLowerCase()}-report.csv`,
      rpt.metrics.map((m) => ({
        ReportID: rpt.id,
        Title: rpt.title,
        Type: rpt.type,
        Period: rpt.period,
        Metric: m.label,
        Value: m.value,
      })),
    );
    toast(`Downloaded CSV export for ${rpt.id}.`, 'success');
  };

  const handleExportHtml = (rpt: ReportItem) => {
    downloadHtmlReport(rpt.title, `${rpt.type} · ${rpt.period} · Author: ${rpt.author}`, [
      {
        heading: 'Executive Summary',
        rows: [
          ['Report ID', rpt.id],
          ['Summary', rpt.summary],
          ['Generated At', rpt.generatedAt],
        ],
      },
      {
        heading: 'Key Metrics',
        rows: rpt.metrics.map((m) => [m.label, m.value]),
      },
    ]);
    toast(`Downloaded printable HTML report for ${rpt.id}.`, 'success');
  };

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="System · Exportable Dossiers"
        title="Analytics & Reporting Centre"
        description="Generate and download incident dossiers, threat summaries, attack-chain briefs, forensic ledgers, and security posture reports in CSV or printable HTML format."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        {reports.map((rpt) => (
          <Panel key={rpt.id} className="flex flex-col justify-between gap-2">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {rpt.id} · {rpt.type} · {rpt.period}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">{rpt.title}</h2>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap">
                  {rpt.generatedAt}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{rpt.summary}</p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
                {rpt.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-[var(--text-muted)] text-[11px]">{m.label}</div>
                    <div className="font-mono font-semibold text-[var(--text-primary)] mt-0.5 tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--text-muted)]">Author: {rpt.author}</span>
              <div className="flex items-center gap-2">
                <ActionButton variant="secondary" onClick={() => handleExportCsv(rpt)}>
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </ActionButton>
                <ActionButton variant="primary" onClick={() => handleExportHtml(rpt)}>
                  <FileText className="w-3.5 h-3.5" />
                  Download HTML
                </ActionButton>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
