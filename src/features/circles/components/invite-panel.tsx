import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { circleKeys, sendInvite } from "../api";
import { inviteSchema, type InviteValues } from "../schemas";
import { inviteState, type Invite } from "../types";
import { InviteStateBadge } from "./status-pills";

export function InvitePanel({ groupId, status, invites }: { groupId: string; status: string; invites: Invite[] | undefined }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const canInvite = status === "OPEN";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteValues>({ resolver: zodResolver(inviteSchema) });

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null);
    try {
      await sendInvite(groupId, email);
      await queryClient.invalidateQueries({ queryKey: circleKeys.sent(groupId) });
      toast.success(`Invite sent to ${email}`);
      reset();
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "We couldn't send the invite. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  const list = [...(invites ?? [])].sort(
    (a, b) => +new Date(b.createdAt ?? b.expiresAt) - +new Date(a.createdAt ?? a.expiresAt),
  );

  return (
    <section aria-label="Invites" className="mt-10">
      <h2 className="font-display text-xl font-bold">Invite people</h2>
      <p className="mt-1 max-w-prose text-ink-soft">
        {canInvite
          ? "Enter the email they signed up with. They'll see the invite in the app and get an email."
          : "Invites can only be sent while the circle is still filling up."}
      </p>

      {canInvite && (
        <form onSubmit={onSubmit} noValidate className="mt-4 max-w-lg">
          {error && (
            <div className="mb-3">
              <Alert tone="error">{error}</Alert>
            </div>
          )}
          <div className="flex gap-2.5">
            <div className="min-w-0 flex-1">
              <label htmlFor="invite-email" className="sr-only">
                Email address
              </label>
              <Input
                id="invite-email"
                type="email"
                placeholder="friend@example.com"
                autoComplete="off"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "invite-email-error" : undefined}
                {...register("email")}
              />
            </div>
            <Button type="submit" loading={isSubmitting}>
              Send invite
            </Button>
          </div>
          {errors.email && (
            <p id="invite-email-error" className="mt-1.5 text-sm text-danger">
              {errors.email.message}
            </p>
          )}
        </form>
      )}

      <h3 className="mt-8 font-display text-lg font-bold">Invites you've sent</h3>
      {list.length === 0 ? (
        <p className="mt-2 text-ink-soft">No invites yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[26rem] text-left">
            <caption className="sr-only">Invites sent for this circle</caption>
            <thead>
              <tr className="border-b border-line text-sm text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-semibold">Email</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Expires</th>
                <th scope="col" className="py-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((i) => (
                <tr key={i.id} className="border-b border-line">
                  <td className="py-3 pr-3 font-medium">{i.email ?? "Invited member"}</td>
                  <td className="py-3 pr-3 text-ink-soft">{formatDate(i.expiresAt)}</td>
                  <td className="py-3 text-right">
                    <InviteStateBadge state={inviteState(i)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
