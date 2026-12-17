import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Tone = "good" | "wait" | "bad" | "neutral";

const tones: Record<Tone, string> = {
  good: "bg-mint text-leaf-ink",
  wait: "bg-gold/20 text-[#6b4d05]",
  bad: "bg-danger-bg text-danger",
  neutral: "bg-line text-ink",
};

export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

export function FilterChips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 rounded-full px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf-deep",
            value === o.value ? "bg-leaf-deep text-white" : "bg-mint text-leaf-ink hover:bg-line",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
