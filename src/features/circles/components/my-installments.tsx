import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DepositStatusBadge } from "@/features/savings/components/status-badge";
import { ApiError } from "@/lib/api";
import { describeDue, formatDate, formatNaira } from "@/lib/format";
import { rememberPayment } from "@/lib/pending-payment";
import { cn } from "@/lib/utils";
import { payInstallment } from "../api";
import { useMyInstallments } from "../hooks";

export function MyInstallments({ groupId, groupName }: { groupId: string; groupName: string }) {
  const { data, isPending, isError, error } = useMyInstallments(groupId);

  const pay = useMutation({
    mutationFn: (installmentId: string) => payInstallment(installmentId).then((res) => ({ res, installmentId })),
    onSuccess: ({ res, installmentId }) => {
      rememberPayment(res.reference, {
        kind: "installment",
        returnTo: routes.circle(groupId),
        label: groupName,
        groupId,
        installmentId,
      });
      window.location.assign(res.authorizationUrl);
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "We couldn't start the payment. Try again."),
  });

  if (isPending) return <div className="mt-10 h-24 animate-pulse rounded-panel bg-mint" role="status" aria-label="Loading your installments" />;
  if (isError) {
    return (
      <div className="mt-10">
        <Alert tone="error">{error.message}</Alert>
      </div>
    );
  }

  const list = [...data].sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt));
  if (list.length === 0) return null;
  const next = list.find((i) => i.status !== "PAID");

  return (
    <section aria-label="Your installments" className="mt-10">
      <h2 className="font-display text-xl font-bold">Your installments</h2>

      {next ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-panel bg-mint px-6 py-5">
          <div>
            <p className="text-sm text-leaf-ink">Next payment</p>
            <p className="tabular font-display text-2xl font-bold">{formatNaira(next.amountKobo)}</p>
            <p className={cn("text-sm", next.status === "OVERDUE" ? "font-semibold text-danger" : "text-ink-soft")}>
              {describeDue(next.dueAt)} · {formatDate(next.dueAt)}
              {next.lateFeeKobo ? ` · includes ${formatNaira(next.lateFeeKobo)} late fee` : ""}
            </p>
          </div>
          <Button size="lg" loading={pay.isPending} onClick={() => pay.mutate(next.id)}>
            Pay {formatNaira(next.amountKobo)}
          </Button>
        </div>
      ) : (
        <p className="mt-4 rounded-control bg-mint px-4 py-3 text-leaf-ink">You're all paid up.</p>
      )}

      <div className="relative mt-4 overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">Your installments for {groupName}</caption>
          <thead>
            <tr className="border-b border-line text-sm text-ink-soft">
              <th scope="col" className="py-2 pr-3 font-semibold">Round</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Due</th>
              <th scope="col" className="py-2 pr-3 text-right font-semibold">Amount</th>
              <th scope="col" className="py-2 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((i) => (
              <tr key={i.id} className="border-b border-line">
                <td className="tabular py-3 pr-3 text-ink-soft">{i.cycle?.number ?? i.sequence}</td>
                <td className="py-3 pr-3">{formatDate(i.dueAt)}</td>
                <td className="tabular py-3 pr-3 text-right font-semibold">{formatNaira(i.amountKobo)}</td>
                <td className="py-3 text-right">
                  <DepositStatusBadge status={i.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
