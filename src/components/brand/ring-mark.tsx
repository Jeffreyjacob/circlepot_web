import { cn } from "@/lib/utils";

const TAU = Math.PI * 2;

function ringPoints(count: number, radius: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (i / count) * TAU;
    return { x: 100 + radius * Math.cos(angle), y: 100 + radius * Math.sin(angle) };
  });
}

/**
 * A savings circle: one dot per member, and the gold dot is whoever collects
 * this round. Used as the logo and, larger, as the main illustration.
 */
export function RingMark({
  size = 28,
  dots = 6,
  active = 0,
  className,
}: {
  size?: number;
  dots?: number;
  active?: number;
  className?: string;
}) {
  const points = ringPoints(dots, 66);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label="Circlepot" className={className}>
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={22} fill={i === active ? "var(--color-gold)" : "var(--color-leaf)"} />
      ))}
    </svg>
  );
}

/** The large ring. The gold dot makes one lap on load, then rests. */
export function BigRing({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const points = ringPoints(8, 78);
  const dot = tone === "dark" ? "#8fd19e" : "var(--color-leaf)";
  const text = tone === "dark" ? "#f3f8f1" : "var(--color-ink)";
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={cn("w-full", className)}>
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={15} fill={dot} opacity={tone === "dark" ? 0.85 : 0.9} />
      ))}
      <g className="ring-lap">
        <circle cx={points[0].x} cy={points[0].y} r={15} fill="var(--color-gold)" />
      </g>
      <text
        x="100"
        y="100"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="44"
        fill={text}
      >
        ₦
      </text>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <RingMark size={30} />
      <span className="font-display text-xl font-bold tracking-tight">Circlepot</span>
    </span>
  );
}
