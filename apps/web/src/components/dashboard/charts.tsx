/** Gráficos SVG leves (sem dependência). Acessíveis via <title>/aria-label. */

export function Sparkline({ points, label }: { points: number[]; label: string }) {
  const w = 600;
  const h = 140;
  const max = Math.max(1, ...points);
  const step = points.length > 1 ? w / (points.length - 1) : w;
  const coords = points.map((v, i) => [i * step, h - 10 - (v / max) * (h - 30)] as const);
  const line = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = coords.length ? `${line} L${w},${h} L0,${h} Z` : "";

  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="h-36 w-full">
      <defs>
        <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
      </defs>
      {area && <path d={area} fill="url(#spark)" />}
      {line && <path d={line} fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {coords.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.5" fill="#050a1f" stroke="#22d3ee" strokeWidth="2" />
      ))}
    </svg>
  );
}

export function BarList({ items }: { items: { label: string; value: number; tone?: string }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-white/70">{i.label}</span>
            <span className="font-medium text-white">{i.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/8" role="presentation">
            <div className="h-full rounded-full bg-linear-to-r from-azure to-cyan" style={{ width: `${(i.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/8" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-linear-to-r from-azure to-cyan" style={{ width: `${value}%` }} />
      </div>
      <span className="w-10 text-right text-xs text-white/60">{value}%</span>
    </div>
  );
}
