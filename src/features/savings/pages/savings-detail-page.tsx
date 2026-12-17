import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ApiError } from "@/lib/api";
import { describeDue, formatDate, formatNaira } from "@/lib/format";
import { rememberPayment } from "@/lib/pending-payment";
import { cn } from "@/lib/utils";
import { payDeposit, savingsKeys, withdrawGoal } from "../api";
import { ProgressBar } from "../components/progress-bar";
import {
  DepositStatusBadge,
  GoalStatusBadge,
} from "../components/status-badge";
import { useSavingsGoal } from "../hooks";
import { FREQUENCY_LABEL } from "../types";

export function SavingsDetailPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const { data: goal, isPending, isError, error } = useSavingsGoal(id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  const pay = useMutation({
    mutationFn: (depositId: string) =>
      payDeposit(id, depositId).then((res) => ({ res, depositId })),
    onSuccess: ({ res, depositId }) => {
      rememberPayment(res.reference, {
        kind: "savings",
        returnTo: routes.savingsGoal(id),
        label: goal?.name ?? "your goal",
        goalId: id,
        depositId,
      });
      // Paystack hosts the payment page. It sends the person back to /payments/callback.
      window.location.assign(res.authorizationUrl);
    },
    onError: (e) =>
      toast.error(
        e instanceof ApiError
          ? e.message
          : "We couldn't start the payment. Try again.",
      ),
  });

  const withdraw = useMutation({
    mutationFn: () => withdrawGoal(id),
    onSuccess: async () => {
      setConfirmOpen(false);
      await queryClient.invalidateQueries({ queryKey: savingsKeys.all });
      toast.success(
        "Withdrawal started. We'll mark it paid out once your bank confirms.",
      );
    },
    onError: (e) => {
      const message =
        e instanceof ApiError
          ? e.message
          : "We couldn't start the withdrawal. Try again.";
      setConfirmOpen(false);
      setWithdrawError(message);
      toast.error(message);
    },
  });

  if (isPending) {
    return (
      <div role="status" aria-busy className="space-y-4">
        <span className="sr-only">Loading your goal</span>
        <div className="h-9 w-64 animate-pulse rounded-control bg-mint" />
        <div className="h-40 animate-pulse rounded-panel bg-mint" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-xl space-y-4">
        <Alert tone="error">{error.message}</Alert>
        <Button asChild variant="secondary">
          <Link to={routes.savings}>Back to savings</Link>
        </Button>
      </div>
    );
  }

  const schedule = [...goal.deposit].sort((a, b) => a.sequence - b.sequence);
  const nextDeposit = schedule.find((d) => d.status !== "PAID");
  const remaining = Math.max(0, goal.targetKobo - goal.paidKobo);
  const paidCount = schedule.filter((d) => d.status === "PAID").length;

  return (
    <div>
      <Link
        to={routes.savings}
        className="text-sm font-semibold text-leaf-deep hover:underline"
      >
        Back to savings
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">{goal.name}</h1>
        <GoalStatusBadge status={goal.status} />
      </div>
      <p className="mt-1 text-ink-soft">
        {FREQUENCY_LABEL[goal.frequency]} · {formatDate(goal.startDate)} to{" "}
        {formatDate(goal.endDate)}
      </p>

      <section
        aria-label="Progress"
        className="mt-8 rounded-panel bg-surface p-6 ring-1 ring-line"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p>
            <span className="tabular font-display text-4xl font-bold">
              {formatNaira(goal.paidKobo)}
            </span>
            <span className="ml-2 text-ink-soft">
              of {formatNaira(goal.targetKobo)}
            </span>
          </p>
          <p className="tabular font-semibold">{goal.progressPercent}%</p>
        </div>
        <ProgressBar
          percent={goal.progressPercent}
          label="Savings progress"
          className="mt-4 h-3"
        />
        {goal.status === "ACTIVE" && (
          <p className="mt-3 text-sm text-ink-soft">
            {formatNaira(remaining)} to go.
          </p>
        )}
      </section>

      {goal.status === "ACTIVE" && nextDeposit && (
        <section
          aria-label="Next deposit"
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-panel bg-mint px-6 py-5"
        >
          <div>
            <p className="text-sm text-leaf-ink">Next deposit</p>
            <p className="tabular font-display text-2xl font-bold">
              {formatNaira(nextDeposit.amountKobo)}
            </p>
            <p
              className={cn(
                "text-sm",
                nextDeposit.status === "OVERDUE"
                  ? "font-semibold text-danger"
                  : "text-ink-soft",
              )}
            >
              {describeDue(nextDeposit.dueAt)} · {formatDate(nextDeposit.dueAt)}
            </p>
          </div>
          <Button
            size="lg"
            loading={pay.isPending}
            onClick={() => pay.mutate(nextDeposit.id)}
          >
            Pay {formatNaira(nextDeposit.amountKobo)}
          </Button>
        </section>
      )}

      {goal.status === "TARGET_REACHED" && (
        <section
          aria-label="Withdraw"
          className="mt-6 rounded-panel bg-gold/15 px-6 py-5"
        >
          <h2 className="font-display text-xl font-bold">
            You reached your target
          </h2>
          <p className="mt-1 max-w-prose text-ink-soft">
            {formatNaira(goal.targetKobo)} will be sent to your default bank
            account.
          </p>
          {withdrawError && (
            <div className="mt-4">
              <Alert tone="error">
                {withdrawError}{" "}
                <Link to={routes.accounts} className="font-semibold underline">
                  Check your bank accounts
                </Link>
              </Alert>
            </div>
          )}
          <Button
            size="lg"
            className="mt-4"
            onClick={() => setConfirmOpen(true)}
          >
            Withdraw {formatNaira(goal.targetKobo)}
          </Button>
        </section>
      )}

      {goal.status === "COMPLETED" && (
        <p className="mt-6 rounded-control bg-mint px-4 py-3 text-leaf-ink">
          This goal is complete
          {goal.completedAt
            ? ` and was paid out on ${formatDate(goal.completedAt)}`
            : ""}
          .
        </p>
      )}

      <section aria-label="Deposit schedule" className="mt-10">
        <h2 className="font-display text-xl font-bold">
          Deposit schedule{" "}
          <span className="font-body text-base font-normal text-ink-soft">
            ({paidCount} of {schedule.length} paid)
          </span>
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[26rem] text-left">
            <caption className="sr-only">Deposits for {goal.name}</caption>
            <thead>
              <tr className="border-b border-line text-sm text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  #
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Due
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">
                  Amount
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((d) => (
                <tr key={d.id} className="border-b border-line">
                  <td className="tabular py-3 pr-3 text-ink-soft">
                    {d.sequence}
                  </td>
                  <td className="py-3 pr-3">{formatDate(d.dueAt)}</td>
                  <td className="tabular py-3 pr-3 text-right font-semibold">
                    {formatNaira(d.amountKobo)}
                  </td>
                  <td className="py-3 text-right">
                    <DepositStatusBadge status={d.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Withdraw to your bank account?"
        description={`${formatNaira(goal.targetKobo)} will be sent to your default bank account. This can't be cancelled once it starts.`}
        confirmLabel="Withdraw"
        loading={withdraw.isPending}
        onConfirm={() => {
          setWithdrawError(null);
          withdraw.mutate();
        }}
      />
    </div>
  );
}
