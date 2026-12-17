import { useState } from "react";
import { Link } from "react-router-dom";
import { LuChevronRight, LuPlus } from "react-icons/lu";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatDate, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FREQUENCY_LABEL } from "@/features/savings/types";
import { GroupStatusBadge } from "../components/status-pills";
import { useGroups } from "../hooks";

export function CirclesListPage() {
  const [scope, setScope] = useState<"current" | "ended">("current");
  const { data, isPending, isError, error } = useGroups(scope);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Circles</h1>
          <p className="mt-1 text-ink-soft">Save with other people. Everyone pays in, one person collects each round.</p>
        </div>
        <Button asChild>
          <Link to={routes.circlesNew}>
            <LuPlus aria-hidden /> New circle
          </Link>
        </Button>
      </div>

      <div role="group" aria-label="Show circles" className="mt-7 flex gap-2">
        {(["current", "ended"] as const).map((s) => (
          <button
            key={s}
            aria-pressed={scope === s}
            onClick={() => setScope(s)}
            className={cn(
              "h-9 rounded-full px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf-deep",
              scope === s ? "bg-leaf-deep text-white" : "bg-mint text-leaf-ink hover:bg-line",
            )}
          >
            {s === "current" ? "Current" : "Ended"}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isPending && (
          <div role="status" aria-busy className="space-y-3">
            <span className="sr-only">Loading your circles</span>
            {[0, 1].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-control bg-mint" />
            ))}
          </div>
        )}
        {isError && <Alert tone="error">{error.message}</Alert>}

        {data && data.length === 0 && (
          <div className="rounded-panel border border-dashed border-line px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold">
              {scope === "current" ? "You're not in a circle yet" : "No finished circles"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-ink-soft">
              {scope === "current"
                ? "Start one and invite the people you want to save with, or accept an invite someone sent you."
                : "Circles you've finished or that were cancelled will show here."}
            </p>
            {scope === "current" && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link to={routes.circlesNew}>Start a circle</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link to={routes.invites}>See my invites</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {data && data.length > 0 && (
          <ul className="divide-y divide-line border-y border-line">
            {data.map((g) => (
              <li key={g.id}>
                <Link
                  to={routes.circle(g.id)}
                  className="group flex items-center justify-between gap-4 px-1 py-5 hover:bg-mint/50 focus-visible:outline-2 focus-visible:outline-leaf-deep sm:px-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="truncate font-display text-lg font-bold">{g.name}</h2>
                      <GroupStatusBadge status={g.status} />
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">
                      {formatNaira(g.potKobo)} pot · {g.seats} members · {FREQUENCY_LABEL[g.frequency]?.toLowerCase()} ·{" "}
                      {formatDate(g.startDate)} to {formatDate(g.endDate)}
                    </p>
                  </div>
                  <LuChevronRight aria-hidden className="shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
