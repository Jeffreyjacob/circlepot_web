import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FilterChips, StatusPill, type Tone } from "@/components/ui/status-pill";
import { circleKeys } from "@/features/circles/api";
import { savingsKeys } from "@/features/savings/api";
import { ApiError } from "@/lib/api";
import { formatDate, formatNaira } from "@/lib/format";
import { describePayment, fetchPayments, paymentKeys, verifyPayment, type Payment } from "../api";

type Filter = "ALL" | "PAID" | "WAITING" | "PROBLEM";

const filters: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PAID", label: "Paid" },
  { value: "WAITING", label: "Waiting" },
  { value: "PROBLEM", label: "Failed or duplicate" },
];

const isWaiting = (s: string) => s === "INITIATED" || s === "PENDING";

function pill(status: string): { tone: Tone; label: string } {
  switch (status) {
    case "SUCCESS":
      return { tone: "good", label: "Paid" };
    case "PENDING":
      return { tone: "wait", label: "Confirming" };
    case "INITIATED":
      return { tone: "wait", label: "Not completed" };
    case "FAILED":
      return { tone: "bad", label: "Failed" };
    case "DUPLICATE":
      return { tone: "bad", label: "Paid twice" };
    default:
      return { tone: "neutral", label: status };
  }
}

function matches(p: Payment, f: Filter) {
  if (f === "ALL") return true;
  if (f === "PAID") return p.status === "SUCCESS";
  if (f === "WAITING") return isWaiting(p.status);
  return p.status === "FAILED" || p.status === "DUPLICATE";
}

export function PaymentsPage() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error } = useQuery({ queryKey: paymentKeys.all, queryFn: fetchPayments });
  const [params, setParams] = useSearchParams();
  const rawFilter = params.get("filter");
  const filter: Filter = filters.some((f) => f.value === rawFilter) ? (rawFilter as Filter) : "ALL";

  const setFilter = (next: Filter) => {
    const p = new URLSearchParams();
    if (next !== "ALL") p.set("filter", next);
    setParams(p);
  };

  const check = useMutation({
    mutationFn: (p: Payment) => verifyPayment(p.reference),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentKeys.all }),
        queryClient.invalidateQueries({ queryKey: savingsKeys.all }),
        queryClient.invalidateQueries({ queryKey: circleKeys.all }),
      ]);
      toast.success("Checked with Paystack");
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "We couldn't check this payment. Try again."),
  });

  const all = [...(data ?? [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const rows = all.filter((p) => matches(p, filter));
  const hasDuplicate = all.some((p) => p.status === "DUPLICATE");
  const totalPaid = all.filter((p) => p.status === "SUCCESS").reduce((sum, p) => sum + p.amountKobo, 0);
  const waiting = all.filter((p) => isWaiting(p.status)).length;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Payments</h1>
      <p className="mt-1 max-w-prose text-ink-soft">Every payment you've started, for circles and for your own savings.</p>

      {data && all.length > 0 && (
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-panel bg-surface p-5 ring-1 ring-line sm:max-w-md">
          <div>
            <dt className="text-sm text-ink-soft">Total paid</dt>
            <dd className="tabular font-display text-2xl font-bold">{formatNaira(totalPaid)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-soft">Waiting for confirmation</dt>
            <dd className="tabular font-display text-2xl font-bold">{waiting}</dd>
          </div>
        </dl>
      )}

      {hasDuplicate && (
        <div className="mt-6">
          <Alert tone="info">
            Some payments were made twice for the same installment or deposit. It's only counted once, and the extra is
            flagged for a refund.
          </Alert>
        </div>
      )}

      <div className="mt-7">
        <FilterChips label="Filter payments" value={filter} options={filters} onChange={setFilter} />
      </div>

      <div className="mt-6">
        {isPending && (
          <div role="status" aria-busy className="space-y-3">
            <span className="sr-only">Loading your payments</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-control bg-mint" />
            ))}
          </div>
        )}
        {isError && <Alert tone="error">{error.message}</Alert>}

        {data && rows.length === 0 && (
          <div className="rounded-panel border border-dashed border-line px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold">{all.length === 0 ? "No payments yet" : "Nothing here"}</h2>
            <p className="mx-auto mt-2 max-w-sm text-ink-soft">
              {all.length === 0
                ? "When you pay a savings deposit or a circle installment, it will show up here."
                : "Try another filter."}
            </p>
          </div>
        )}

        {rows.length > 0 && (
          <div className="relative overflow-x-auto">
            <table className="w-full text-left">
              <caption className="sr-only">Your payments</caption>
              <thead>
                <tr className="border-b border-line text-sm text-ink-soft">
                  <th scope="col" className="hidden py-2 pr-3 font-semibold sm:table-cell">Date</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">For</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Amount</th>
                  <th scope="col" className="py-2 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const s = pill(p.status);
                  return (
                    <tr key={p.id} className="border-b border-line align-middle">
                      <td className="hidden py-3.5 pr-3 text-ink-soft sm:table-cell">{formatDate(p.paidAt ?? p.createdAt)}</td>
                      <td className="py-3.5 pr-3">
                        <p className="font-medium">{describePayment(p)}</p>
                        <p className="text-sm text-ink-soft" title={p.reference}>
                          Ref {p.reference.length > 14 ? `${p.reference.slice(0, 14)}…` : p.reference}
                        </p>
                        <p className="text-sm text-ink-soft sm:hidden">{formatDate(p.paidAt ?? p.createdAt)}</p>
                        {isWaiting(p.status) && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            loading={check.isPending && check.variables?.id === p.id}
                            onClick={() => check.mutate(p)}
                          >
                            Check status
                          </Button>
                        )}
                      </td>
                      <td className="tabular py-3.5 pr-3 text-right font-semibold">{formatNaira(p.amountKobo)}</td>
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
      </div>
    </div>
  );
}
