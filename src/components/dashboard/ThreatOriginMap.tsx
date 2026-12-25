import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';
import { Minus, Plus, RotateCcw, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActionButton, Panel, SegmentedTabs, SeverityText } from '../shared/UI';
import { AnimatedNumber } from '../shared/AnimatedNumber';
import type { RouteId, Severity } from '../../types';

interface ThreatOrigin {
  id: string;
  city: string;
  country: string;
  coords: [number, number]; // [lon, lat]
  ip: string;
  asn: string;
  category: string;
  mitreId: string;
  events: number;
  severity: Severity;
  targetRoute: RouteId;
  detail: string;
}

const HQ_COORDS: [number, number] = [103.82, 1.35]; // Singapore HQ

const THREAT_ORIGINS: ThreatOrigin[] = [
  {
    id: 'ORG-RO',
    city: 'Bucharest',
    country: 'Romania',
    coords: [26.1, 44.43],
    ip: '185.220.101.47',
    asn: 'AS205100',
    category: 'Tor Exit · Password Spray',
    mitreId: 'T1110.003',
    events: 1420,
    severity: 'Critical',
    targetRoute: 'attack-chain',
    detail: 'Primary origin of INC-2026-0412 password spraying and impossible travel MFA bypass.',
  },
  {
    id: 'ORG-US',
    city: 'New York',
    country: 'United States',
    coords: [-74.0, 40.71],
    ip: '104.244.73.19',
    asn: 'AS14061',
    category: 'Canary AWS Key Abuse',
    mitreId: 'T1552.001',
    events: 38,
    severity: 'Critical',
    targetRoute: 'deception',
    detail: 'External proxy invoked planted AWS honeytoken CANARY-AWS-KEY-04.',
  },
  {
    id: 'ORG-RU',
    city: 'Moscow',
    country: 'Russia',
    coords: [37.62, 55.75],
    ip: '91.214.124.88',
    asn: 'AS48693',
    category: 'SSH Brute Force Probe',
    mitreId: 'T1110.001',
    events: 214,
    severity: 'High',
    targetRoute: 'deception',
    detail: 'Automated dictionary scanner targeting DECOY-SSH-EU02 bastion.',
  },
  {
    id: 'ORG-NL',
    city: 'Amsterdam',
    country: 'Netherlands',
    coords: [4.9, 52.37],
    ip: '45.142.212.61',
    asn: 'AS202425',
    category: 'Cobalt Strike C2 Beacon',
    mitreId: 'T1071.001',
    events: 149,
    severity: 'High',
    targetRoute: 'threat-intelligence',
    detail: 'Periodic HTTPS beacon dropped by perimeter egress firewall EDGE-FW-01.',
  },
  {
    id: 'ORG-DE',
    city: 'Frankfurt',
    country: 'Germany',
    coords: [8.68, 50.11],
    ip: '193.32.162.144',
    asn: 'AS51396',
    category: 'WAF SQL Injection Probe',
    mitreId: 'T1190',
    events: 94,
    severity: 'Medium',
    targetRoute: 'threat-detection',
    detail: 'Stacked UNION SQL injection payloads targeting customer portal invoice endpoint.',
  },
  {
    id: 'ORG-BR',
    city: 'São Paulo',
    country: 'Brazil',
    coords: [-46.63, -23.55],
    ip: '176.10.99.200',
    asn: 'AS28573',
    category: 'Dormant Admin VPN Probe',
    mitreId: 'T1078.001',
    events: 27,
    severity: 'High',
    targetRoute: 'identity-risk',
    detail: 'Blocked VPN login attempt reusing legacy administrator credentials.',
  },
  {
    id: 'ORG-JP',
    city: 'Tokyo',
    country: 'Japan',
    coords: [139.69, 35.69],
    ip: '198.51.100.42',
    asn: 'AS2497',
    category: 'Cloud IAM Policy Drift',
    mitreId: 'T1098.001',
    events: 16,
    severity: 'Medium',
    targetRoute: 'attack-surface',
    detail: 'Unapproved inline policy expansion observed in ap-southeast-1.',
  },
  {
    id: 'ORG-ZA',
    city: 'Johannesburg',
    country: 'South Africa',
    coords: [28.05, -26.2],
    ip: '196.41.123.14',
    asn: 'AS3741',
    category: 'DNS Reconnaissance',
    mitreId: 'T1048.003',
    events: 62,
    severity: 'Medium',
    targetRoute: 'threat-intelligence',
    detail: 'Elevated high-entropy TXT subdomain probes matching passive sink signature.',
  },
];

const SEVERITY_COLORS: Record<Severity, string> = {
  Critical: '#FF3355',
  High: '#E11D48',
  Medium: '#F59E0B',
  Low: '#22C55E',
};

const MAP_WIDTH = 920;
const MAP_HEIGHT = 400;

export function ThreatOriginMap() {
  const { navigate } = useApp();
  const [filter, setFilter] = useState<'All' | 'Critical' | 'High' | 'Medium'>('All');
  const [selectedId, setSelectedId] = useState<string>(THREAT_ORIGINS[0].id);
  const [zoom, setZoom] = useState(1);

  const { countries, projection, pathGen } = useMemo(() => {
    const topo = worldData as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries);
    const proj = geoNaturalEarth1().fitExtent(
      [
        [10, 10],
        [MAP_WIDTH - 10, MAP_HEIGHT - 10],
      ],
      geo,
    );
    return { countries: geo.features, projection: proj, pathGen: geoPath(proj) };
  }, []);

  const visibleOrigins = useMemo(
    () => (filter === 'All' ? THREAT_ORIGINS : THREAT_ORIGINS.filter((o) => o.severity === filter)),
    [filter],
  );

  const active =
    visibleOrigins.find((o) => o.id === selectedId) ?? visibleOrigins[0] ?? THREAT_ORIGINS[0];

  const hqPoint = projection(HQ_COORDS) ?? [0, 0];
  const totalEvents = visibleOrigins.reduce((acc, o) => acc + o.events, 0);

  return (
    <Panel className="p-0 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Global Threat Origin Map
          </h2>
          <p className="text-[11px] text-[var(--text-muted)]">
            Click any origin marker to inspect source IP, ASN, and MITRE mapping converging on Singapore HQ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedTabs
            value={filter}
            onChange={(next) => {
              setFilter(next);
              const first = next === 'All' ? THREAT_ORIGINS[0] : THREAT_ORIGINS.find((o) => o.severity === next);
              if (first) setSelectedId(first.id);
            }}
            options={[
              { id: 'All', label: 'All', count: THREAT_ORIGINS.length },
              { id: 'Critical', label: 'Critical' },
              { id: 'High', label: 'High' },
              { id: 'Medium', label: 'Medium' },
            ]}
          />
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Zoom in map"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Zoom out map"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-1.5 rounded-lg glass-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Reset map zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-8 relative bg-[var(--flow-bg)] overflow-hidden border-b xl:border-b-0 xl:border-r border-[var(--border-subtle)]">
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="w-full h-[300px] sm:h-[360px] select-none block"
            role="img"
            aria-label="Interactive global threat origin map"
          >
            <defs>
              <radialGradient id="hqGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D946EF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#D946EF" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g
              transform={`translate(${MAP_WIDTH / 2}, ${MAP_HEIGHT / 2}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
              style={{ transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {/* World landmass */}
              {countries.map((c, idx) => {
                const d = pathGen(c);
                if (!d) return null;
                return (
                  <path
                    key={c.id ?? idx}
                    d={d}
                    className="fill-[#1c1f2b] stroke-[#2d3142] dark:fill-[#191b25] dark:stroke-[#2b2e3f]"
                    strokeWidth={0.55}
                    style={{ vectorEffect: 'non-scaling-stroke' }}
                  />
                );
              })}

              {/* Curved attack arcs */}
              {visibleOrigins.map((origin) => {
                const src = projection(origin.coords);
                if (!src) return null;
                const mx = (src[0] + hqPoint[0]) / 2;
                const dist = Math.hypot(hqPoint[0] - src[0], hqPoint[1] - src[1]);
                const my = (src[1] + hqPoint[1]) / 2 - Math.min(dist * 0.28, 92);
                const d = `M ${src[0]} ${src[1]} Q ${mx} ${my} ${hqPoint[0]} ${hqPoint[1]}`;
                const isSelected = origin.id === active.id;
                const color = SEVERITY_COLORS[origin.severity];
                return (
                  <path
                    key={`arc-${origin.id}`}
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={isSelected ? 2.1 : 1.1}
                    strokeOpacity={isSelected ? 0.95 : 0.42}
                    strokeDasharray="5 4"
                    className="cursor-pointer transition-opacity"
                    onClick={() => setSelectedId(origin.id)}
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="18"
                      to="0"
                      dur={isSelected ? '1.2s' : '2.4s'}
                      repeatCount="indefinite"
                    />
                  </path>
                );
              })}

              {/* HQ target marker (Singapore) */}
              <g transform={`translate(${hqPoint[0]}, ${hqPoint[1]})`}>
                <circle r="18" fill="url(#hqGlow)" />
                <circle r="5" fill="#D946EF" stroke="#F8FAFC" strokeWidth="1.4" />
                <text
                  y="16"
                  textAnchor="middle"
                  fill="#E879F9"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  HQ · SG
                </text>
              </g>

              {/* Origin markers */}
              {visibleOrigins.map((origin) => {
                const pt = projection(origin.coords);
                if (!pt) return null;
                const isSelected = origin.id === active.id;
                const color = SEVERITY_COLORS[origin.severity];
                return (
                  <g
                    key={origin.id}
                    transform={`translate(${pt[0]}, ${pt[1]})`}
                    onClick={() => setSelectedId(origin.id)}
                    onMouseEnter={() => setSelectedId(origin.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle r="13" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1" />
                    )}
                    <circle
                      r={isSelected ? 5.5 : 3.8}
                      fill={color}
                      stroke="#08090D"
                      strokeWidth="1.2"
                    />
                    {isSelected && (
                      <text
                        y="-10"
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="9.5"
                        fontFamily="DM Sans, sans-serif"
                        fontWeight="600"
                      >
                        {origin.city}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="absolute bottom-2.5 left-3 flex items-center gap-3 px-2.5 py-1 rounded-lg bg-[#0c0d12]/80 backdrop-blur-md border border-[#232531] text-[10.5px] font-mono text-[#C8CBD8]">
            <span>
              Origins: <strong className="text-[#F8FAFC]">{visibleOrigins.length}</strong>
            </span>
            <span>
              Events: <strong className="text-[#FF3355]"><AnimatedNumber value={totalEvents} /></strong>
            </span>
          </div>
        </div>

        {/* Selected origin inspector */}
        <div className="xl:col-span-4 p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  {active.country} · {active.asn}
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">
                  {active.city}
                </h3>
              </div>
              <SeverityText severity={active.severity} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)]/65">
                <div className="text-[10.5px] text-[var(--text-muted)]">Observed Events</div>
                <div className="font-display text-2xl font-bold text-[#FF3355] leading-tight mt-0.5">
                  <AnimatedNumber value={active.events} />
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)]/65">
                <div className="text-[10.5px] text-[var(--text-muted)]">MITRE Technique</div>
                <div className="font-mono text-sm font-semibold text-[#E879F9] mt-1.5">
                  {active.mitreId}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Source IP</span>
                <span className="font-mono text-[var(--text-primary)]">{active.ip}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Vector</span>
                <span className="text-[var(--text-primary)] text-right">{active.category}</span>
              </div>
              <p className="pt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                {active.detail}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-1 overflow-x-auto">
              {visibleOrigins.slice(0, 4).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelectedId(o.id)}
                  className={`px-2 py-1 rounded-md text-[10.5px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                    o.id === active.id
                      ? 'bg-[#E11D48]/18 text-[#FF3355]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {o.city.split(' ')[0]}
                </button>
              ))}
            </div>
            <ActionButton variant="primary" onClick={() => navigate(active.targetRoute)}>
              Investigate
              <ArrowUpRight className="w-3.5 h-3.5" />
            </ActionButton>
          </div>
        </div>
      </div>
    </Panel>
  );
}
