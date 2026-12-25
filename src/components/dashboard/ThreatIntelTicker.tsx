import { useMemo, useState } from 'react';
import { ArrowUpRight, Clock, Copy, Pause, Play, Radio } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { blackevilApi } from '../../services/api';
import { cn, severityTextClass } from '../../utils/cn';
import { ActionButton, DetailDrawer, SeverityText } from '../shared/UI';
import { GlassSelect } from '../shared/GlassSelect';
import { AnimatedNumber } from '../shared/AnimatedNumber';
import type { RouteId, Severity } from '../../types';

interface TickerItem {
  id: string;
  kind: 'Threat Event' | 'IOC Indicator';
  label: string;
  value: string;
  fullValue: string;
  tag: string;
  tactic: string;
  source: string;
  asset: string;
  timestamp: string;
  relativeTime: string;
  minutesAgo: number;
  severity: Severity;
  status: string;
  confidence: number;
  summary: string;
  route: RouteId;
}

type TimelineWindow = 'all' | '15m' | '1h' | '6h' | '24h';

const WINDOW_LIMIT_MINUTES: Record<TimelineWindow, number> = {
  all: Number.POSITIVE_INFINITY,
  '15m': 15,
  '1h': 60,
  '6h': 360,
  '24h': 1440,
};

const WINDOW_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: '15m', label: 'Last 15m' },
  { value: '1h', label: 'Last 1h' },
  { value: '6h', label: 'Last 6h' },
  { value: '24h', label: 'Last 24h' },
];

const RELATIVE_EVENT_OFFSETS = [2, 7, 14, 21, 29, 41, 52, 68, 94, 138, 210, 315, 420, 610, 880, 1120];
const RELATIVE_IOC_OFFSETS = [4, 12, 34, 78, 195, 520];

function formatRelative(mins: number): string {
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

export function ThreatIntelTicker() {
  const { navigate, toast } = useApp();
  const [windowFilter, setWindowFilter] = useState<TimelineWindow>('all');
  const [paused, setPaused] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TickerItem | null>(null);

  const allItems = useMemo<TickerItem[]>(() => {
    const indicators = blackevilApi.getIndicators();
    const events = blackevilApi.getEvents();

    const mappedEvents: TickerItem[] = events.map((ev, idx) => {
      const mins = RELATIVE_EVENT_OFFSETS[idx] ?? (idx + 1) * 45;
      return {
        id: ev.id,
        kind: 'Threat Event',
        label: ev.eventType,
        value: `${ev.host} · ${ev.sourceIp}`,
        fullValue: ev.sourceIp,
        tag: ev.mitreId,
        tactic: ev.mitreTactic,
        source: ev.source,
        asset: ev.entity,
        timestamp: `${ev.timestamp} UTC`,
        relativeTime: formatRelative(mins),
        minutesAgo: mins,
        severity: ev.severity,
        status: ev.status,
        confidence: ev.severity === 'Critical' ? 96 : ev.severity === 'High' ? 89 : ev.severity === 'Medium' ? 78 : 64,
        summary: ev.summary,
        route: ev.incidentId === 'INC-2026-0412' ? 'attack-chain' : 'threat-detection',
      };
    });

    const mappedIocs: TickerItem[] = indicators.map((ioc, idx) => {
      const mins = RELATIVE_IOC_OFFSETS[idx] ?? (idx + 2) * 80;
      return {
        id: ioc.id,
        kind: 'IOC Indicator',
        label: ioc.category,
        value: ioc.value.length > 26 ? `${ioc.value.slice(0, 22)}...` : ioc.value,
        fullValue: ioc.value,
        tag: ioc.mitreId,
        tactic: ioc.type,
        source: ioc.feed,
        asset: ioc.relatedIncidents.join(', ') || 'Global Feed',
        timestamp: `${ioc.lastSeen} · Latest hit`,
        relativeTime: formatRelative(mins),
        minutesAgo: mins,
        severity: ioc.reputation === 'Malicious' ? 'Critical' : 'Medium',
        status: ioc.reputation,
        confidence: ioc.score,
        summary: ioc.context,
        route: 'threat-intelligence',
      };
    });

    return [...mappedEvents, ...mappedIocs].sort((a, b) => a.minutesAgo - b.minutesAgo);
  }, []);

  const filteredItems = useMemo(() => {
    const limit = WINDOW_LIMIT_MINUTES[windowFilter];
    return allItems.filter((item) => item.minutesAgo <= limit);
  }, [allItems, windowFilter]);

  // Duplicate for seamless marquee loop when there are multiple items
  const loopItems = filteredItems.length > 0 ? [...filteredItems, ...filteredItems] : [];

  const copyIndicator = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    toast('Copied value to clipboard.', 'success');
  };

  return (
    <>
      <div className="glass-panel rounded-2xl overflow-visible flex flex-wrap sm:flex-nowrap items-center min-h-11">
        {/* Feed label trigger */}
        <button
          type="button"
          onClick={() => navigate('threat-intelligence')}
          className="h-11 px-3 flex items-center gap-1.5 border-r border-[var(--border-subtle)] bg-[#E11D48]/12 text-[#FF3355] rounded-l-2xl shrink-0 cursor-pointer hover:bg-[#E11D48]/18 transition-colors"
        >
          <Radio className="w-3.5 h-3.5" />
          <span className="text-[11px] font-display font-semibold tracking-wider whitespace-nowrap">
            Threat Feed
          </span>
          <span className="font-mono text-[10px] text-[#F8FAFC]/80 tabular-nums">
            {filteredItems.length}
          </span>
        </button>

        {/* Scrolling marquee feed */}
        <div className="ticker-container relative flex-1 min-w-[200px] h-11 flex items-center overflow-hidden">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-7 z-10"
            style={{ background: 'linear-gradient(90deg, var(--bg-card), transparent)' }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-7 z-10"
            style={{ background: 'linear-gradient(270deg, var(--bg-card), transparent)' }}
          />

          {loopItems.length === 0 ? (
            <div className="px-4 text-xs text-[var(--text-muted)]">
              No feed events inside selected timeframe.
            </div>
          ) : (
            <div
              className="ticker-track items-center py-2"
              style={{
                animationDuration: `${Math.max(45, filteredItems.length * 9)}s`,
                animationPlayState: paused ? 'paused' : 'running',
              }}
            >
              {loopItems.map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="inline-flex items-center gap-2 px-3.5 text-xs whitespace-nowrap shrink-0 hover:bg-[var(--text-primary)]/[0.05] rounded-lg py-1 transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {item.relativeTime}
                  </span>
                  <span className={cn('font-semibold text-[11px]', severityTextClass(item.severity))}>
                    {item.severity}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">{item.value}</span>
                  <span className="font-mono text-[11px] text-[#E879F9]">{item.tag}</span>
                  <span className="ml-1.5 text-[var(--border-strong)]" aria-hidden="true">
                    |
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chronological timeline filter & pause/play controls */}
        <div className="h-11 px-2 border-l border-[var(--border-subtle)] flex items-center gap-1.5 shrink-0 ml-auto">
          <Clock className="w-3.5 h-3.5 text-[var(--text-muted)] hidden md:block" />
          <GlassSelect
            ariaLabel="Filter threat feed timeline"
            value={windowFilter}
            onChange={(val) => setWindowFilter(val as TimelineWindow)}
            options={WINDOW_OPTIONS}
          />
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume threat feed ticker' : 'Pause threat feed ticker'}
            className="p-1.5 rounded-xl glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Detailed Event Inspector Drawer */}
      <DetailDrawer
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.label || ''}
        subtitle={selectedItem ? `${selectedItem.id} · ${selectedItem.kind} · ${selectedItem.relativeTime}` : ''}
      >
        {selectedItem && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div className="glass-panel rounded-xl p-2.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">Confidence / Score</div>
                <div className="font-display text-2xl font-bold text-[#E879F9] leading-tight mt-0.5">
                  <AnimatedNumber value={selectedItem.confidence} suffix="%" duration={600} />
                </div>
              </div>
              <div className="glass-panel rounded-xl p-2.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">Severity &amp; Status</div>
                <div className="mt-1 flex items-center gap-2">
                  <SeverityText severity={selectedItem.severity} />
                  <span className="text-[var(--text-muted)] text-xs">·</span>
                  <span className="text-xs font-medium text-[var(--text-primary)]">{selectedItem.status}</span>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <code className="text-xs font-mono text-[var(--text-primary)] break-all">
                {selectedItem.fullValue}
              </code>
              <button
                type="button"
                onClick={() => copyIndicator(selectedItem.fullValue)}
                className="p-1.5 rounded-lg glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                aria-label="Copy indicator value"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-1">Summary</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {selectedItem.summary}
              </p>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] text-xs border-y border-[var(--border-subtle)]">
              {[
                ['Timestamp', selectedItem.timestamp],
                ['Source / Feed', selectedItem.source],
                ['Asset / Case', selectedItem.asset],
                ['MITRE Technique', selectedItem.tag],
                ['Tactic / Type', selectedItem.tactic],
              ].map(([k, v]) => (
                <div key={k} className="py-2 flex items-center justify-between gap-3">
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono text-[var(--text-primary)] text-right">{v}</span>
                </div>
              ))}
            </div>

            {/* Chronological neighbor events inside the active timeline filter */}
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                Nearby Timeline Events ({WINDOW_OPTIONS.find((w) => w.value === windowFilter)?.label})
              </h3>
              <div className="space-y-1 max-h-[200px] overflow-y-auto">
                {filteredItems.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs text-left transition-colors cursor-pointer',
                      item.id === selectedItem.id
                        ? 'bg-[#E11D48]/14 text-[var(--text-primary)] border border-[#E11D48]/30'
                        : 'hover:bg-[var(--text-primary)]/[0.05] border border-transparent text-[var(--text-secondary)]',
                    )}
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono text-[10.5px] text-[var(--text-muted)] mr-2">
                        {item.relativeTime}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                    </div>
                    <SeverityText severity={item.severity} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <ActionButton
                variant="primary"
                onClick={() => {
                  const target = selectedItem.route;
                  setSelectedItem(null);
                  navigate(target);
                }}
              >
                Open Related Module
                <ArrowUpRight className="w-3.5 h-3.5" />
              </ActionButton>
              <ActionButton variant="secondary" onClick={() => copyIndicator(selectedItem.fullValue)}>
                <Copy className="w-3.5 h-3.5" />
                Copy Value
              </ActionButton>
            </div>
          </>
        )}
      </DetailDrawer>
    </>
  );
}
