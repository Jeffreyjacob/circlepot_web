import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LuArrowDown, LuArrowUp } from "react-icons/lu";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ApiError } from "@/lib/api";
import { cancelGroup, circleKeys, setPayoutOrder, startGroup } from "../api";
import type { Group, Member } from "../types";

const nameOf = (m: Member) => m.user?.name ?? m.name ?? m.user?.email ?? "Member";

export function HostControls({ group, members }: { group: Group; members: Member[] }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const accepted = useMemo(
    () =>
      members
        .filter((m) => m.status === undefined || m.status === "ACCEPTED")
        .sort((a, b) => (a.payoutOrder ?? 999) - (b.payoutOrder ?? 999)),
    [members],
  );

  const [order, setOrder] = useState<string[]>(() => accepted.map((m) => m.id));
  const [error, setError] = useState<string | null>(null);
  const [confirmStart, setConfirmStart] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Keep the local order in step if people join while this page is open.
  const ids = accepted.map((m) => m.id);
  const current = [...order.filter((id) => ids.includes(id)), ...ids.filter((id) => !order.includes(id))];
  const byId = new Map(accepted.map((m) => [m.id, m]));

  const move = (index: number, by: -1 | 1) => {
    const next = [...current];
    const target = index + by;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
  };

  const full = accepted.length === group.seats;

  const start = useMutation({
    mutationFn: async () => {
      // The API wants the order saved before it will start the circle.
      await setPayoutOrder(group.id, current);
      return startGroup(group.id);
    },
    onSuccess: async () => {
      setConfirmStart(false);
      await queryClient.invalidateQueries({ queryKey: circleKeys.all });
      toast.success("Your circle has started");
    },
    onError: (e) => {
      const message = e instanceof ApiError ? e.message : "We couldn't start the circle. Try again.";
      setConfirmStart(false);
      setError(message);
      toast.error(message);
    },
  });

  const cancel = useMutation({
    mutationFn: () => cancelGroup(group.id),
    onSuccess: async () => {
      setConfirmCancel(false);
      await queryClient.invalidateQueries({ queryKey: circleKeys.all });
      toast.success("Circle cancelled");
      navigate(routes.circles, { replace: true });
    },
    onError: (e) => {
      const message = e instanceof ApiError ? e.message : "We couldn't cancel the circle. Try again.";
      setConfirmCancel(false);
      setError(message);
      toast.error(message);
    },
  });

  return (
    <section aria-label="Start the circle" className="mt-10 rounded-panel bg-mint px-6 py-6">
      <h2 className="font-display text-xl font-bold">Start the circle</h2>
      <p className="mt-1 max-w-prose text-ink-soft">
        {full
          ? "Everyone has joined. Choose who collects first, then start. The payment schedule is created when you start."
          : `${accepted.length} of ${group.seats} seats are filled. Every seat must be filled before you can start, and the number of seats can't be changed. If you need a different number, cancel this circle and create a new one.`}
      </p>

      {accepted.length > 0 && (
        <div className="mt-5">
          <h3 className="font-display text-lg font-bold">Order of collection</h3>
          <ol className="mt-2 divide-y divide-line rounded-control bg-surface">
            {current.map((id, i) => {
              const m = byId.get(id)!;
              return (
                <li key={id} className="flex items-center gap-3 px-4 py-3">
                  <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-mint font-display font-bold text-leaf-ink">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{nameOf(m)}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Move ${nameOf(m)} up`}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <LuArrowUp aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Move ${nameOf(m)} down`}
                    disabled={i === current.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <LuArrowDown aria-hidden />
                  </Button>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-sm text-ink-soft">Person 1 collects in the first round, person 2 in the second, and so on.</p>
        </div>
      )}

      {error && (
        <div className="mt-5">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      <p className="mt-5 text-sm text-ink-soft">
        Every member also needs a verified default bank account to be able to receive their payout.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button size="lg" disabled={!full} onClick={() => setConfirmStart(true)}>
          Start circle
        </Button>
        <Button size="lg" variant="outline" className="text-danger" onClick={() => setConfirmCancel(true)}>
          Cancel circle
        </Button>
      </div>

      <ConfirmDialog
        open={confirmStart}
        onOpenChange={setConfirmStart}
        title="Start this circle?"
        description="The collection order and the payment schedule are set from here. Members will be asked to pay their first installment."
        confirmLabel="Start circle"
        loading={start.isPending}
        onConfirm={() => {
          setError(null);
          start.mutate();
        }}
      />
      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Cancel this circle?"
        description="Pending invites stop working and the circle can't be started again. You can create a new circle afterwards."
        confirmLabel="Cancel circle"
        loading={cancel.isPending}
        onConfirm={() => {
          setError(null);
          cancel.mutate();
        }}
      />
    </section>
  );
}
