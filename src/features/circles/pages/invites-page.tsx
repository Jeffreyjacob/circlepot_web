import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ApiError } from "@/lib/api";
import { formatDate, formatNaira } from "@/lib/format";
import { FREQUENCY_LABEL } from "@/features/savings/types";
import { acceptInvite, circleKeys, declineInvite } from "../api";
import { InviteStateBadge } from "../components/status-pills";
import { useMyInvites } from "../hooks";
import { inviteState, type Invite } from "../types";

export function InvitesPage() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error } = useMyInvites();
  const [accepting, setAccepting] = useState<Invite | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [declining, setDeclining] = useState<Invite | null>(null);

  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: circleKeys.invites }),
    queryClient.invalidateQueries({ queryKey: circleKeys.all }),
  ]);

  const accept = useMutation({
    mutationFn: (i: Invite) => acceptInvite(i.id),
    onSuccess: async () => {
      setAccepting(null);
      setAgreed(false);
      await refresh();
      toast.success("You've joined the circle");
    },
    onError: (e) => {
      setAccepting(null);
      toast.error(e instanceof ApiError ? e.message : "We couldn't accept the invite. Try again.");
    },
  });

  const decline = useMutation({
    mutationFn: (i: Invite) => declineInvite(i.id),
    onSuccess: async () => {
      setDeclining(null);
      await refresh();
      toast.success("Invite declined");
    },
    onError: (e) => {
      setDeclining(null);
      toast.error(e instanceof ApiError ? e.message : "We couldn't decline the invite. Try again.");
    },
  });

  const all = data ?? [];
  const pending = all.filter((i) => inviteState(i) === "PENDING");
  const earlier = all.filter((i) => inviteState(i) !== "PENDING");

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Invites</h1>
      <p className="mt-1 text-ink-soft">Circles other people have asked you to join.</p>

      <div className="mt-8">
        {isPending && (
          <div role="status" aria-busy className="space-y-3">
            <span className="sr-only">Loading your invites</span>
            <div className="h-24 animate-pulse rounded-control bg-mint" />
          </div>
        )}
        {isError && <Alert tone="error">{error.message}</Alert>}

        {data && all.length === 0 && (
          <div className="rounded-panel border border-dashed border-line px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold">No invites yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-ink-soft">
              When someone invites you to a circle, it will show up here. They need to use the email you signed up with.
            </p>
            <Button asChild variant="secondary" className="mt-6">
              <Link to={routes.circles}>Go to circles</Link>
            </Button>
          </div>
        )}

        {pending.length > 0 && (
          <ul className="divide-y divide-line border-y border-line">
            {pending.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold">{i.group?.name ?? "A savings circle"}</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    {[
                      i.invitedBy?.name ?? i.group?.host?.name ? `From ${i.invitedBy?.name ?? i.group?.host?.name}` : null,
                      i.group?.potKobo !== undefined ? `${formatNaira(i.group.potKobo)} pot` : null,
                      i.group?.seats !== undefined ? `${i.group.seats} members` : null,
                      i.group?.frequency ? FREQUENCY_LABEL[i.group.frequency]?.toLowerCase() : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-soft">Answer by {formatDate(i.expiresAt)}</p>
                </div>
                <div className="flex gap-2.5">
                  <Button variant="outline" onClick={() => setDeclining(i)}>
                    Decline
                  </Button>
                  <Button
                    onClick={() => {
                      setAgreed(false);
                      setAccepting(i);
                    }}
                  >
                    Accept
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {earlier.length > 0 && (
          <section aria-label="Earlier invites" className="mt-10">
            <h2 className="font-display text-lg font-bold">Earlier</h2>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {earlier.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 py-3.5">
                  <span className="font-medium">{i.group?.name ?? "A savings circle"}</span>
                  <InviteStateBadge state={inviteState(i)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <ConfirmDialog
        open={accepting !== null}
        onOpenChange={(open) => !open && setAccepting(null)}
        title={`Join ${accepting?.group?.name ?? "this circle"}?`}
        description={
          <span className="block">
            <span className="block">
              You'll pay your share each round, and the host will set the order people collect in.
            </span>
            <label className="mt-4 flex items-start gap-3 text-ink">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 size-5 accent-leaf-deep"
              />
              <span className="text-sm">
                I'll pay on time. I understand part of my payout is held back, and late payments are charged a late fee.
              </span>
            </label>
          </span>
        }
        confirmLabel="Join circle"
        loading={accept.isPending}
        confirmDisabled={!agreed}
        onConfirm={() => accepting && accept.mutate(accepting)}
      />

      <ConfirmDialog
        open={declining !== null}
        onOpenChange={(open) => !open && setDeclining(null)}
        title="Decline this invite?"
        description="The host will see that you declined. They'd need to send a new invite if you change your mind."
        confirmLabel="Decline"
        loading={decline.isPending}
        onConfirm={() => declining && decline.mutate(declining)}
      />
    </div>
  );
}
