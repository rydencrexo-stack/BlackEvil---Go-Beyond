import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { blackevilApi } from '../../services/api';
import {
  PageHeader,
  Panel,
  SegmentedTabs,
  SeverityText,
} from '../../components/shared/UI';
import { ChartTooltip } from '../../components/charts/Charts';

type CategoryFilter = 'All' | 'Login Activity' | 'Resource Access' | 'Privilege Change' | 'Endpoint' | 'Network';

export function AnomalyIntelligencePage() {
  const anomalies = blackevilApi.getAnomalies();
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [selectedId, setSelectedId] = useState(anomalies[0].id);

  const visible = useMemo(
    () => (category === 'All' ? anomalies : anomalies.filter((a) => a.category === category)),
    [anomalies, category],
  );

  const active = visible.find((a) => a.id === selectedId) ?? visible[0];

  return (
    <div className="space-y-2">
      <PageHeader
        kicker="Detection · Behavioral Baselines"
        title="AI Anomaly Intelligence"
        description="Compare observed activity against rolling behavioral baselines to surface unusual logins, resource access bursts, privilege drift, and endpoint deviations."
      />

      <SegmentedTabs<CategoryFilter>
        value={category}
        onChange={(next) => {
          setCategory(next);
          const match = next === 'All' ? anomalies[0] : anomalies.find((a) => a.category === next);
          if (match) setSelectedId(match.id);
        }}
        options={[
          { id: 'All', label: 'All Categories', count: anomalies.length },
          { id: 'Login Activity', label: 'Login' },
          { id: 'Resource Access', label: 'Resource' },
          { id: 'Privilege Change', label: 'Privilege' },
          { id: 'Endpoint', label: 'Endpoint' },
          { id: 'Network', label: 'Network' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-2">
        <Panel className="xl:col-span-5 p-3">
          <div className="divide-y divide-[var(--border-subtle)]">
            {visible.map((item) => {
              const isSelected = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E11D48]/10'
                      : 'hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono text-[var(--text-muted)]">
                      {item.id} · {item.category}
                    </span>
                    <SeverityText severity={item.severity} />
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-mono text-[var(--text-muted)] tabular-nums">
                    <span>{item.entity}</span>
                    <span className="text-[#D946EF]">Score {item.anomalyScore}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        {active && (
          <div className="xl:col-span-7 space-y-4">
            <Panel>
              <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs text-[var(--text-muted)] font-mono">
                    {active.id} · {active.category} · {active.timestamp}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
                    {active.title}
                  </h2>
                </div>
                <div className="flex items-center gap-6 text-right">
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">Anomaly Score</div>
                    <div className="font-mono text-2xl font-semibold text-[#FF3355] tabular-nums">
                      {active.anomalyScore}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">Confidence</div>
                    <div className="font-mono text-2xl font-semibold text-[#D946EF] tabular-nums">
                      {active.confidence}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 py-4 border-b border-[var(--border-subtle)] text-xs">
                <div>
                  <div className="text-[var(--text-muted)]">Normal Behavior Baseline</div>
                  <div className="mt-1 font-mono text-sm text-[#22C55E]">{active.baselineValue}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Observed Behavior</div>
                  <div className="mt-1 font-mono text-sm text-[#FF3355]">{active.observedValue}</div>
                </div>
              </div>

              <div className="pt-4">
                <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                  Normal vs. Anomalous Activity Trend
                </h3>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={active.series}>
                      <defs>
                        <linearGradient id="obsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E11D48" stopOpacity={0.32} />
                          <stop offset="95%" stopColor="#E11D48" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                      <XAxis dataKey="hour" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} width={32} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#22C55E" strokeWidth={1.6} fill="none" strokeDasharray="4 4" />
                      <Area type="monotone" dataKey="observed" name="Observed" stroke="#E11D48" strokeWidth={2.2} fill="url(#obsGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Panel>

            <Panel>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                Detection Explanation
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {active.explanation}
              </p>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mt-4 mb-2">
                Supporting Evidence
              </h3>
              <ul className="space-y-1.5 text-xs font-mono text-[var(--text-muted)]">
                {active.evidence.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="text-[#E11D48]">·</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        )}
      </div>
    </div>
  );
}
