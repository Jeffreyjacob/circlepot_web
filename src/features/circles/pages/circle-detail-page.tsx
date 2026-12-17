import { Link, useParams } from "react-router-dom";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatDate, formatNaira } from "@/lib/format";
import { FREQUENCY_LABEL } from "@/features/savings/types";
import { GroupStatusBadge } from "../components/status-pills";
import { HostControls } from "../components/host-controls";
import { InvitePanel } from "../components/invite-panel";
import { MyInstallments } from "../components/my-installments";
import { useGroup, useSentInvites } from "../hooks";

export function CircleDetailPage() {
  const { id = "" } = useParams();
  const { data: group, isPending, isError, error } = useGroup(id);
  // Only the host is allowed to list sent invites, so success here means "you're the host".
  const sent = useSentInvites(id);
  const isHost = sent.isSuccess;

  if (isPending) {
    return (
      <div role="status" aria-busy className="space-y-4">
        <span className="sr-only">Loading the circle</span>
        <div className="h-9 w-64 animate-pulse rounded-control bg-mint" />
        <div className="h-32 animate-pulse rounded-panel bg-mint" />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="max-w-xl space-y-4">
        <Alert tone="error">{error.message}</Alert>
        <Button asChild variant="secondary">
          <Link to={routes.circles}>Back to circles</Link>
        </Button>
      </div>
    );
  }

  const members = group.memberships ?? group.members ?? [];
  const facts: [string, string][] = [
    ["Pot each round", formatNaira(group.potKobo)],
    ["Members", String(group.seats)],
    ["Rounds", FREQUENCY_LABEL[group.frequency] ?? group.frequency],
    ["Runs", `${formatDate(group.startDate)} to ${formatDate(group.endDate)}`],
  ];
  if (group.heldPercent !== undefined)
    facts.push(["Held share", `${group.heldPercent}%`]);
  const lateFee = group.lateFeeKobo ?? group.lateFeeKobo;
  if (lateFee !== undefined) facts.push(["Late fee", formatNaira(lateFee)]);

  return (
    <div>
      <Link
        to={routes.circles}
        className="text-sm font-semibold text-leaf-deep hover:underline"
      >
        Back to circles
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">{group.name}</h1>
        <GroupStatusBadge status={group.status} />
      </div>
      {isHost && (
        <p className="mt-1 text-ink-soft">You're the host of this circle.</p>
      )}

      <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="font-display text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {members.length > 0 && (
        <section aria-label="Members" className="mt-10">
          <h2 className="font-display text-xl font-bold">
            Members{" "}
            <span className="font-body text-base font-normal text-ink-soft">
              ({members.length} of {group.seats})
            </span>
          </h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="font-medium">
                  {m.user?.name ?? m.name ?? m.user?.email ?? "Member"}
                </span>
                {m.payoutOrder ? (
                  <span className="text-sm text-ink-soft">
                    Collects round {m.payoutOrder}
                  </span>
                ) : m.status && m.status !== "ACCEPTED" ? (
                  <span className="text-sm text-ink-soft">
                    {m.status === "INVITED"
                      ? "Invited"
                      : m.status.toLowerCase()}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {group.status === "ACTIVE" && (
        <MyInstallments groupId={id} groupName={group.name} />
      )}

      {isHost && group.status === "OPEN" && (
        <HostControls
          key={members.map((m) => m.id).join(",")}
          group={group}
          members={members}
        />
      )}

      {isHost && (
        <InvitePanel groupId={id} status={group.status} invites={sent.data} />
      )}
    </div>
  );
}
