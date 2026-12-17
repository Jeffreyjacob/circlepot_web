import { Link, useSearchParams } from "react-router-dom";
import { LuPlus } from "react-icons/lu";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FilterChips } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";
import { GoalRow } from "../components/goal-row";
import { useSavingsList } from "../hooks";
import type { SavingsStatus } from "../types";

const filters: { value: SavingsStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Saving" },
  { value: "TARGET_REACHED", label: "Ready to withdraw" },
  { value: "COMPLETED", label: "Paid out" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function SavingsListPage() {
  const [params, setParams] = useSearchParams();
  const rawStatus = params.get("status");
  const status = filters.some((f) => f.value === rawStatus) && rawStatus !== "ALL" ? (rawStatus as SavingsStatus) : undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);

  const { data, isPending, isError, error, isPlaceholderData } = useSavingsList(status, page);

  const go = (next: { status?: SavingsStatus; page?: number }) => {
    const p = new URLSearchParams();
    if (next.status) p.set("status", next.status);
    if (next.page && next.page > 1) p.set("page", String(next.page));
    setParams(p);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Savings</h1>
          <p className="mt-1 text-ink-soft">Goals you're saving toward on your own.</p>
        </div>
        <Button asChild>
          <Link to={routes.savingsNew}>
            <LuPlus aria-hidden /> New goal
          </Link>
        </Button>
      </div>

      <div className="mt-7">
        <FilterChips
          label="Filter goals"
          value={status ?? "ALL"}
          options={filters}
          onChange={(value) => go({ status: value === "ALL" ? undefined : (value as SavingsStatus) })}
        />
      </div>

      <div className={cn("mt-6", isPlaceholderData && "opacity-60 transition-opacity")}>
        {isPending && (
          <div aria-busy className="space-y-3" role="status">
            <span className="sr-only">Loading your goals</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-control bg-mint" />
            ))}
          </div>
        )}

        {isError && <Alert tone="error">{error.message}</Alert>}

        {data && data.data.length === 0 && (
          <div className="rounded-panel border border-dashed border-line px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold">
              {status ? "No goals here" : "You haven't started a goal yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-ink-soft">
              {status
                ? "Try another filter, or start a new goal."
                : "Pick something to save for, a target and how often you'll pay. We'll plan the deposits."}
            </p>
            <Button asChild className="mt-6">
              <Link to={routes.savingsNew}>Start a goal</Link>
            </Button>
          </div>
        )}

        {data && data.data.length > 0 && (
          <ul className="divide-y divide-line border-y border-line">
            {data.data.map((g) => (
              <li key={g.id}>
                <GoalRow goal={g} />
              </li>
            ))}
          </ul>
        )}

        {data && data.totalPages > 1 && (
          <nav aria-label="Pages" className="mt-6 flex items-center justify-between">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => go({ status, page: page - 1 })}>
              Previous
            </Button>
            <p className="text-sm text-ink-soft">
              Page {data.page} of {data.totalPages}
            </p>
            <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => go({ status, page: page + 1 })}>
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
