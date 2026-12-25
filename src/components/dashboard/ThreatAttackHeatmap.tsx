import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActionButton, Panel, SegmentedTabs, SeverityText } from '../shared/UI';
import { AnimatedNumber } from '../shared/AnimatedNumber';
import type { RouteId, Severity } from '../../types';

interface CountryHeatNode {
  code: string;
  country: string;
  region: string;
  vector: string;
  severity: Severity;
  blockedRate: number;
  baseTotal: number;
  mitreId: string;
  targetRoute: RouteId;
  slots: number[]; // 12 two-hour UTC buckets (0..100 intensity)
}

const HOURS = ['00h', '02h', '04h', '06h', '08h', '10h', '12h', '14h', '16h', '18h', '20h', '22h'];

const INITIAL_NODES: CountryHeatNode[] = [
  {
    code: 'RO',
    country: 'Romania',
    region: 'Europe',
    vector: 'Password Spraying (Tor)',
    severity: 'Critical',
    blockedRate: 84,
    baseTotal: 1420,
    mitreId: 'T1110.003',
    targetRoute: 'attack-chain',
    slots: [96, 88, 72, 54, 48, 62, 70, 82, 76, 85, 92, 98],
  },
  {
    code: 'US',
    country: 'United States',
    region: 'North America',
    vector: 'Canary Credential Abuse',
    severity: 'Critical',
    blockedRate: 91,
    baseTotal: 914,
    mitreId: 'T1552.001',
    targetRoute: 'deception',
    slots: [62, 58, 49, 64, 78, 86, 82, 74, 68, 72, 88, 91],
  },
  {
    code: 'RU',
    country: 'Russia',
    region: 'Eurasia',
    vector: 'SSH Brute Force',
    severity: 'High',
    blockedRate: 97,
    baseTotal: 682,
    mitreId: 'T1110.001',
    targetRoute: 'deception',
    slots: [74, 80, 68, 60, 52, 46, 58, 64, 72, 79, 82, 76],
  },
  {
    code: 'NL',
    country: 'Netherlands',
    region: 'Europe',
    vector: 'C2 HTTPS Beacons',
    severity: 'High',
    blockedRate: 95,
    baseTotal: 541,
    mitreId: 'T1071.001',
    targetRoute: 'threat-intelligence',
    slots: [42, 38, 44, 52, 61, 69, 75, 81, 70, 62, 58, 66],
  },
  {
    code: 'CN',
    country: 'China',
    region: 'Asia-Pacific',
    vector: 'Automated Web Recon',
    severity: 'High',
    blockedRate: 92,
    baseTotal: 498,
    mitreId: 'T1190',
    targetRoute: 'attack-surface',
    slots: [68, 72, 64, 55, 48, 52, 40, 46, 59, 66, 74, 70],
  },
  {
    code: 'DE',
    country: 'Germany',
    region: 'Europe',
    vector: 'SQL Injection Probes',
    severity: 'Medium',
    blockedRate: 99,
    baseTotal: 312,
    mitreId: 'T1190',
    targetRoute: 'threat-detection',
    slots: [28, 22, 18, 25, 36, 48, 54, 62, 58, 49, 44, 38],
  },
  {
    code: 'BR',
    country: 'Brazil',
    region: 'South America',
    vector: 'Dormant VPN Attempts',
    severity: 'Medium',
    blockedRate: 94,
    baseTotal: 274,
    mitreId: 'T1078.001',
    targetRoute: 'identity-risk',
    slots: [34, 41, 48, 39, 30, 26, 32, 44, 52, 48, 55, 49],
  },
  {
    code: 'JP',
    country: 'Japan',
    region: 'Asia-Pacific',
    vector: 'Cloud IAM Policy Drift',
    severity: 'Medium',
    blockedRate: 88,
    baseTotal: 196,
    mitreId: 'T1098.001',
    targetRoute: 'attack-surface',
    slots: [22, 19, 14, 24, 38, 44, 42, 36, 28, 31, 40, 35],
  },
];

function heatColor(score: number): string {
  if (score >= 85) return 'rgba(255, 51, 85, 0.92)';
  if (score >= 70) return 'rgba(225, 29, 72, 0.78)';
  if (score >= 55) return 'rgba(217, 70, 239, 0.62)';
  if (score >= 40) return 'rgba(217, 70, 239, 0.34)';
  if (score >= 25) return 'rgba(225, 29, 72, 0.22)';
  return 'rgba(255, 255, 255, 0.05)';
}

export function ThreatAttackHeatmap() {
  const { navigate } = useApp();
  const [view, setView] = useState<'matrix' | 'nodes'>('matrix');
  const [nodes, setNodes] = useState<CountryHeatNode[]>(INITIAL_NODES);
  const [selectedCode, setSelectedCode] = useState<string>('RO');
  const [live, setLive] = useState<boolean>(true);
  const [hoveredCell, setHoveredCell] = useState<{ code: string; hour: string; score: number } | null>(null);

  useEffect(() => {
    if (!live) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setNodes((prev) =>
        prev.map((node) => {
          const lastIdx = node.slots.length - 1;
          const delta = Math.round((Math.random() - 0.44) * 14);
          const nextLast = Math.max(12, Math.min(99, node.slots[lastIdx] + delta));
          const updatedSlots = [...node.slots.slice(0, lastIdx), nextLast];
          return {
            ...node,
            slots: updatedSlots,
            baseTotal: node.baseTotal + Math.max(0, Math.round(delta / 2) + 1),
          };
        }),
      );
    }, 2600);

    return () => window.clearInterval(timer);
  }, [live]);

  const active = useMemo(
    () => nodes.find((n) => n.code === selectedCode) ?? nodes[0],
    [nodes, selectedCode],
  );

  const peakScore = Math.max(...active.slots);
  const peakHour = HOURS[active.slots.indexOf(peakScore)];
  const avgScore = Math.round(active.slots.reduce((a, b) => a + b, 0) / active.slots.length);

  return (
    <Panel className="p-0 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Global Threat Attack Heatmap
            </h2>
            {live && (
              <span className="text-[10px] font-mono font-semibold text-[#FF3355]">
                LIVE
              </span>
            )}
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Country-level attack intensity across 24h UTC windows. Click any country node to inspect live vector details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <SegmentedTabs
            value={view}
            onChange={setView}
            options={[
              { id: 'matrix', label: 'Heatmap Matrix' },
              { id: 'nodes', label: 'Country Nodes' },
            ]}
          />
          <ActionButton
            variant="secondary"
            onClick={() => setLive((v) => !v)}
            className="px-2.5 py-1.5"
          >
            {live ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {live ? 'Pause' : 'Resume'}
          </ActionButton>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-8 p-3 overflow-x-auto border-b xl:border-b-0 xl:border-r border-[var(--border-subtle)]">
          {view === 'matrix' ? (
            <div className="min-w-[560px]">
              {/* Column hour labels */}
              <div className="grid grid-cols-[136px_repeat(12,minmax(0,1fr))] gap-1 mb-1.5 text-[10px] font-mono text-[var(--text-muted)]">
                <div className="pl-1">Country Node</div>
                {HOURS.map((h) => (
                  <div key={h} className="text-center">
                    {h}
                  </div>
                ))}
              </div>

              {/* Country rows */}
              <div className="space-y-1">
                {nodes.map((node) => {
                  const isSelected = node.code === active.code;
                  return (
                    <div
                      key={node.code}
                      className={`grid grid-cols-[136px_repeat(12,minmax(0,1fr))] gap-1 items-center rounded-lg px-1 py-0.5 transition-colors ${
                        isSelected ? 'bg-[#E11D48]/12' : 'hover:bg-[var(--text-primary)]/[0.03]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCode(node.code)}
                        className="flex items-center gap-2 text-left cursor-pointer min-w-0 pr-1"
                      >
                        <span
                          className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            isSelected
                              ? 'bg-[#E11D48] text-white'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {node.code}
                        </span>
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {node.country}
                        </span>
                      </button>

                      {node.slots.map((score, idx) => (
                        <motion.button
                          key={`${node.code}-${idx}`}
                          type="button"
                          whileHover={{ scale: 1.16 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => setSelectedCode(node.code)}
                          onMouseEnter={() =>
                            setHoveredCell({ code: node.country, hour: HOURS[idx], score })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          aria-label={`${node.country} at ${HOURS[idx]} intensity ${score}`}
                          className="h-6 rounded-md border border-white/[0.04] cursor-pointer transition-colors"
                          style={{ backgroundColor: heatColor(score) }}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Scale legend & hover readout */}
              <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono text-[var(--text-muted)]">
                <div className="flex items-center gap-1.5">
                  <span>Low</span>
                  {[18, 32, 48, 62, 76, 94].map((s) => (
                    <span
                      key={s}
                      className="w-4 h-2.5 rounded-sm border border-white/10"
                      style={{ backgroundColor: heatColor(s) }}
                    />
                  ))}
                  <span>Critical</span>
                </div>
                <div className="text-[var(--text-secondary)]">
                  {hoveredCell
                    ? `${hoveredCell.code} · ${hoveredCell.hour} UTC · Heat ${hoveredCell.score}/100`
                    : 'Hover or click any cell to inspect'}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {nodes.map((node) => {
                const isSelected = node.code === active.code;
                const currentHeat = node.slots[node.slots.length - 1];
                return (
                  <motion.button
                    key={node.code}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedCode(node.code)}
                    className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E11D48]/14 border-[#E11D48]'
                        : 'bg-[var(--bg-elevated)]/60 border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-[var(--text-primary)]">{node.code}</span>
                      <span className={currentHeat >= 75 ? 'text-[#FF3355] font-semibold' : 'text-[#E879F9]'}>
                        {currentHeat}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--text-primary)] truncate">
                      {node.country}
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                      <motion.div
                        animate={{ width: `${currentHeat}%` }}
                        transition={{ duration: 0.4 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: heatColor(currentHeat) }}
                      />
                    </div>
                    <div className="mt-1 text-[10px] font-mono text-[var(--text-muted)] truncate">
                      {node.baseTotal.toLocaleString()} events
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Country Node Inspector */}
        <div className="xl:col-span-4 p-3 flex flex-col justify-between gap-2.5">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  {active.code} · {active.region}
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">
                  {active.country}
                </h3>
              </div>
              <SeverityText severity={active.severity} />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="p-2 rounded-xl bg-[var(--bg-elevated)]/65">
                <div className="text-[10px] text-[var(--text-muted)]">Total</div>
                <div className="font-display text-lg font-bold text-[#FF3355] leading-tight">
                  <AnimatedNumber value={active.baseTotal} duration={600} />
                </div>
              </div>
              <div className="p-2 rounded-xl bg-[var(--bg-elevated)]/65">
                <div className="text-[10px] text-[var(--text-muted)]">Avg Heat</div>
                <div className="font-display text-lg font-bold text-[#E879F9] leading-tight">
                  {avgScore}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-[var(--bg-elevated)]/65">
                <div className="text-[10px] text-[var(--text-muted)]">Blocked</div>
                <div className="font-display text-lg font-bold text-[#4ADE80] leading-tight">
                  {active.blockedRate}%
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] text-xs">
              <div className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Top Vector</span>
                <span className="text-[var(--text-primary)] text-right truncate">{active.vector}</span>
              </div>
              <div className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Peak Window</span>
                <span className="font-mono text-[var(--text-primary)]">{peakHour} UTC ({peakScore})</span>
              </div>
              <div className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">MITRE ID</span>
                <span className="font-mono text-[#E879F9]">{active.mitreId}</span>
              </div>
            </div>
          </div>

          <ActionButton
            variant="primary"
            onClick={() => navigate(active.targetRoute)}
            className="w-full"
          >
            Open Related Module
            <ArrowUpRight className="w-3.5 h-3.5" />
          </ActionButton>
        </div>
      </div>
    </Panel>
  );
}
