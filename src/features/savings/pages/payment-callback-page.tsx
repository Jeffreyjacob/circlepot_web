import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { LuCircleCheck } from "react-icons/lu";
import { routes } from "@/app/routes";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { forgetPayment, recallPayment } from "@/lib/pending-payment";
import { savingsKeys } from "../api";
import { useMyInstallments } from "@/features/circles/hooks";
import { useSavingsGoal } from "../hooks";

const GIVE_UP_AFTER_MS = 60_000;

/**
 * Paystack sends people back here after paying. The payment only counts once
 * Paystack tells our server (the webhook), which can take a few seconds. So this
 * page doesn't decide anything: it asks the goal until the deposit shows as paid.
 */
export function PaymentCallbackPage() {
  const [params] = useSearchParams();
  const reference = params.get("reference") ?? params.get("trxref") ?? "";
  // Read once. We forget the saved payment when it succeeds, and the page must not lose it then.
  const [pending] = useState(() =>
    reference ? recallPayment(reference) : null,
  );
  const queryClient = useQueryClient();

  const [startedAt] = useState(() => Date.now());
  const [timedOut, setTimedOut] = useState(false);

  const goalId = pending?.goalId ?? "";
  const groupId = pending?.groupId ?? "";
  const poll = timedOut ? false : 3000;
  const { data: goal } = useSavingsGoal(goalId, { refetchInterval: poll });
  const { data: installments } = useMyInstallments(groupId, {
    refetchInterval: poll,
  });
  const deposit = goal?.deposit.find((d) => d.id === pending?.depositId);
  const installment = installments?.find(
    (i) => i.id === pending?.installmentId,
  );
  const paid = deposit?.status === "PAID" || installment?.status === "PAID";
  const watching = goalId !== "" || groupId !== "";

  useEffect(() => {
    if (paid) {
      forgetPayment(reference);
      void queryClient.invalidateQueries({ queryKey: savingsKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["circles"] });
      return;
    }
    if (!watching) return;
    const t = window.setTimeout(
      () => setTimedOut(true),
      Math.max(0, GIVE_UP_AFTER_MS - (Date.now() - startedAt)),
    );
    return () => window.clearTimeout(t);
  }, [paid, watching, reference, startedAt, queryClient]);

  const back = pending?.returnTo ?? routes.savings;

  let body;
  if (paid) {
    body = (
      <>
        <LuCircleCheck aria-hidden className="mx-auto size-12 text-leaf" />
        <h1 className="mt-4 font-display text-3xl font-bold">
          Payment received
        </h1>
        <p className="mt-2 text-ink-soft">
          Your payment for {pending?.label} is confirmed.
        </p>
      </>
    );
  } else if (!reference || !watching) {
    body = (
      <>
        <h1 className="font-display text-3xl font-bold">Thanks for paying</h1>
        <p className="mt-2 text-ink-soft">
          We'll update your goal as soon as Paystack confirms the payment. Check
          your savings in a moment.
        </p>
      </>
    );
  } else if (timedOut) {
    body = (
      <>
        <h1 className="font-display text-3xl font-bold">Still confirming</h1>
        <p className="mt-2 text-ink-soft">
          Paystack hasn't confirmed this payment yet. If you were charged, it
          will show on your goal once it arrives. You don't need to pay again.
        </p>
      </>
    );
  } else {
    body = (
      <>
        <Spinner className="mx-auto size-8 text-leaf-deep" />
        <h1 className="mt-4 font-display text-3xl font-bold">
          Confirming your payment
        </h1>
        <p role="status" className="mt-2 text-ink-soft">
          This usually takes a few seconds. Keep this page open.
        </p>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      {body}
      <Button asChild className="mt-8" variant={paid ? "primary" : "secondary"}>
        <Link to={back}>
          {pending
            ? groupId
              ? "Back to my circle"
              : "Back to my goal"
            : "Go to savings"}
        </Link>
      </Button>
    </div>
  );
}
