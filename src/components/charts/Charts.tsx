export function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; color?: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border-strong)] rounded-lg px-3 py-2 text-xs">
      {label && <div className="font-medium text-[var(--text-primary)] mb-1.5">{label}</div>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="text-[var(--text-muted)] flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: entry.color || '#E11D48' }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
