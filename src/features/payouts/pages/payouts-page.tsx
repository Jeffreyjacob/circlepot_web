import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FilterChips, StatusPill, type Tone } from "@/components/ui/status-pill";
import { maskAccount } from "@/features/accounts/types";
import { formatDate, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";
import { describePayout, fetchPayouts, payoutKeys, type PayoutFilter } from "../api";

type Filter = NonNullable<PayoutFilter> | "ALL";

const filters: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Scheduled" },
  { value: "PROCESSING", label: "On the way" },
  { value: "SUCCESS", label: "Paid out" },
  { value: "FAILED", label: "Failed" },
];

function pill(status: string): { tone: Tone; label: string } {
  switch (status) {
    case "SUCCESS":
      return { tone: "good", label: "Paid out" };
    case "PROCESSING":
      return { tone: "wait", label: "On the way" };
    case "PENDING":
      return { tone: "wait", label: "Scheduled" };
    case "FAILED":
      return { tone: "bad", label: "Failed" };
    default:
      return { tone: "neutral", label: status };
  }
}

export function PayoutsPage() {
  const [params, setParams] = useSearchParams();
  const rawFilter = params.get("status");
  const filter: Filter = filters.some((f) => f.value === rawFilter) ? (rawFilter as Filter) : "ALL";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const status = filter === "ALL" ? undefined : filter;

  const { data, isPending, isError, error, isPlaceholderData } = useQuery({
    queryKey: payoutKeys.list(status, page),
    queryFn: () => fetchPayouts(status, page),
    placeholderData: keepPreviousData,
  });

  const go = (next: { filter?: Filter; page?: number }) => {
    const p = new URLSearchParams();
    if (next.filter && next.filter !== "ALL") p.set("status", next.filter);
    if (next.page && next.page > 1) p.set("page", String(next.page));
    setParams(p);
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Payouts</h1>
      <p className="mt-1 max-w-prose text-ink-soft">Money sent to your bank account: circle payouts and savings withdrawals.</p>

      <div className="mt-7">
        <FilterChips
          label="Filter payouts"
          value={filter}
          options={filters}
          onChange={(f) => go({ filter: f })}
        />
      </div>

      <div className={cn("mt-6", isPlaceholderData && "opacity-60 transition-opacity")}>
        {isPending && (
          <div role="status" aria-busy className="space-y-3">
            <span className="sr-only">Loading your payouts</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-control bg-mint" />
            ))}
          </div>
        )}
        {isError && <Alert tone="error">{error.message}</Alert>}

        {data && data.items.length === 0 && (
          <div className="rounded-panel border border-dashed border-line px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold">No payouts {status ? "with this status" : "yet"}</h2>
            <p className="mx-auto mt-2 max-w-sm text-ink-soft">
              {status
                ? "Try another filter."
                : "When you collect a circle round or withdraw your savings, the transfer will show up here."}
            </p>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="relative overflow-x-auto">
            <table className="w-full text-left">
              <caption className="sr-only">Your payouts</caption>
              <thead>
                <tr className="border-b border-line text-sm text-ink-soft">
                  <th scope="col" className="hidden py-2 pr-3 font-semibold sm:table-cell">Date</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">For</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Amount</th>
                  <th scope="col" className="py-2 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => {
                  const s = pill(p.status);
                  const bank = p.payoutAccount;
                  return (
                    <tr key={p.id} className="border-b border-line align-middle">
                      <td className="hidden py-3.5 pr-3 text-ink-soft sm:table-cell">{formatDate(p.createdAt)}</td>
                      <td className="py-3.5 pr-3">
                        <p className="font-medium">{describePayout(p)}</p>
                        <p className="text-sm text-ink-soft sm:hidden">{formatDate(p.createdAt)}</p>
                        {bank?.bankName && (
                          <p className="text-sm text-ink-soft">
                            To {bank.bankName}
                            {bank.accountNumber ? ` ${maskAccount(bank.accountNumber)}` : ""}
                          </p>
                        )}
                      </td>
                      <td className="tabular py-3.5 pr-3 text-right">
                        <p className="font-semibold">{formatNaira(p.amountKobo)}</p>
                        {p.heldKobo ? <p className="text-sm text-ink-soft">{formatNaira(p.heldKobo)} held back</p> : null}
                      </td>
                      <td className="py-3.5 text-right">
                        <StatusPill tone={s.tone}>{s.label}</StatusPill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <nav aria-label="Pages" className="mt-6 flex items-center justify-between">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => go({ filter, page: page - 1 })}>
              Previous
            </Button>
            <p className="text-sm text-ink-soft">
              Page {data.page} of {data.totalPages}
            </p>
            <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => go({ filter, page: page + 1 })}>
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
