import { Link } from "react-router-dom";
import { LuChevronRight, LuPlus } from "react-icons/lu";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { GoalRow } from "@/features/savings/components/goal-row";
import { useSavingsList } from "@/features/savings/hooks";
import { FREQUENCY_LABEL } from "@/features/savings/types";
import { GroupStatusBadge } from "@/features/circles/components/status-pills";
import { useGroups, useMyInvites } from "@/features/circles/hooks";
import { inviteState } from "@/features/circles/types";
import { useAuthStore } from "@/features/auth/store";
import { describeDue, formatDate, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";

function greeting() {
  const hour = Number(
    new Date().toLocaleString("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Africa/Lagos",
    }),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  const firstName = useAuthStore((s) => s.user?.name.split(" ")[0]);
  const { data, isPending, isError, error } = useSavingsList(undefined, 1);
  const { data: groups } = useGroups("current");
  const { data: invites } = useMyInvites();

  const goals = data?.data ?? [];
  const saving = goals.filter((g) => g.status === "ACTIVE");
  const ready = goals.filter((g) => g.status === "TARGET_REACHED");
  const totalSaved = goals.reduce((sum, g) => sum + g.paidKobo, 0);
  const circles = groups ?? [];
  const pendingInvites = (invites ?? []).filter((i) => inviteState(i) === "PENDING");

  // The most urgent deposit across all goals still being saved toward.
  const next = saving
    .filter((g) => g.nextUnpaidDeposit)
    .sort(
      (a, b) =>
        +new Date(a.nextUnpaidDeposit!.dueAt) -
        +new Date(b.nextUnpaidDeposit!.dueAt),
    )[0];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">
        {greeting()}, {firstName}
      </h1>

      {pendingInvites.length > 0 && (
        <Link
          to={routes.invites}
          className="mt-6 flex items-center justify-between gap-3 rounded-panel bg-gold/15 px-5 py-4 hover:bg-gold/25 focus-visible:outline-2 focus-visible:outline-leaf-deep"
        >
          <p className="font-semibold">
            {pendingInvites.length === 1
              ? "You have 1 circle invite waiting for an answer"
              : `You have ${pendingInvites.length} circle invites waiting for an answer`}
          </p>
          <LuChevronRight aria-hidden className="shrink-0 text-ink-soft" />
        </Link>
      )}

      {isPending && (
        <div role="status" aria-busy className="mt-8 space-y-4">
          <span className="sr-only">Loading your savings</span>
          <div className="h-28 animate-pulse rounded-panel bg-mint" />
          <div className="h-20 animate-pulse rounded-control bg-mint" />
        </div>
      )}

      {isError && (
        <div className="mt-8">
          <Alert tone="error">{error.message}</Alert>
        </div>
      )}

      {data && goals.length === 0 && (
        <section className="mt-8 rounded-panel bg-mint px-6 py-10">
          <h2 className="font-display text-2xl font-bold">
            Start with one goal
          </h2>
          <p className="mt-2 max-w-md text-ink-soft">
            Pick something to save for, a target and how often you'll pay. We'll
            plan the deposits and remind you before each one is due.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to={routes.savingsNew}>Create a savings goal</Link>
          </Button>
        </section>
      )}

      {data && goals.length > 0 && (
        <>
          {ready.length > 0 && (
            <Link
              to={routes.savingsGoal(ready[0].id)}
              className="mt-8 block rounded-panel bg-gold/15 px-6 py-5 hover:bg-gold/25 focus-visible:outline-2 focus-visible:outline-leaf-deep"
            >
              <p className="font-display text-lg font-bold">
                {ready.length === 1
                  ? `${ready[0].name} reached its target`
                  : `${ready.length} goals reached their target`}
              </p>
              <p className="text-ink-soft">
                You can withdraw it to your bank account.
              </p>
            </Link>
          )}

          {next?.nextUnpaidDeposit && (
            <section
              aria-label="Next deposit"
              className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-panel bg-ink px-6 py-6 text-paper"
            >
              <div>
                <p className="text-[#b9d3c0]">Next deposit · {next.name}</p>
                <p className="tabular font-display text-4xl font-bold">
                  {formatNaira(next.nextUnpaidDeposit.amountKobo)}
                </p>
                <p
                  className={cn(
                    "mt-1",
                    next.nextUnpaidDeposit.status === "OVERDUE"
                      ? "font-semibold text-[#ffb4a8]"
                      : "text-[#b9d3c0]",
                  )}
                >
                  {describeDue(next.nextUnpaidDeposit.dueAt)} ·{" "}
                  {formatDate(next.nextUnpaidDeposit.dueAt)}
                </p>
              </div>
              <Button
                asChild
                size="lg"
                className="bg-leaf text-ink hover:bg-[#4ade80]"
              >
                <Link to={routes.savingsGoal(next.id)}>Pay now</Link>
              </Button>
            </section>
          )}

          <dl className="mt-8 grid grid-cols-3 divide-x divide-line">
            <div className="pr-4">
              <dt className="text-sm text-ink-soft">Saved so far</dt>
              <dd className="tabular font-display text-2xl font-bold sm:text-3xl">
                {formatNaira(totalSaved)}
              </dd>
            </div>
            <div className="px-4">
              <dt className="text-sm text-ink-soft">Goals in progress</dt>
              <dd className="tabular font-display text-2xl font-bold sm:text-3xl">
                {saving.length}
              </dd>
            </div>
            <div className="pl-4">
              <dt className="text-sm text-ink-soft">Ready to withdraw</dt>
              <dd className="tabular font-display text-2xl font-bold sm:text-3xl">
                {ready.length}
              </dd>
            </div>
          </dl>

          <section aria-label="Your goals" className="mt-10">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">Your goals</h2>
              <Button asChild variant="secondary" size="sm">
                <Link to={routes.savingsNew}>
                  <LuPlus aria-hidden /> New goal
                </Link>
              </Button>
            </div>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {goals.slice(0, 4).map((g) => (
                <li key={g.id}>
                  <GoalRow goal={g} />
                </li>
              ))}
            </ul>
            {(goals.length > 4 || (data?.totalPages ?? 1) > 1) && (
              <Link
                to={routes.savings}
                className="mt-4 inline-block font-semibold text-leaf-deep hover:underline"
              >
                See all goals
              </Link>
            )}
          </section>
        </>
      )}

      <section aria-label="Your circles" className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Your circles</h2>
          <Button asChild variant="secondary" size="sm">
            <Link to={routes.circlesNew}>
              <LuPlus aria-hidden /> New circle
            </Link>
          </Button>
        </div>

        {groups && circles.length === 0 && (
          <div className="mt-3 rounded-panel bg-mint px-5 py-4">
            <p className="font-semibold">You're not in a circle yet</p>
            <p className="mt-1 text-sm text-ink-soft">
              Start one and invite people, or join one with an invite.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button asChild size="sm">
                <Link to={routes.circlesNew}>Start a circle</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to={routes.circles}>See circles</Link>
              </Button>
            </div>
          </div>
        )}

        {circles.length > 0 && (
          <>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {circles.slice(0, 3).map((g) => (
                <li key={g.id}>
                  <Link
                    to={routes.circle(g.id)}
                    className="group flex items-center justify-between gap-4 px-1 py-4 hover:bg-mint/50 focus-visible:outline-2 focus-visible:outline-leaf-deep sm:px-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="truncate font-display text-lg font-bold">{g.name}</h3>
                        <GroupStatusBadge status={g.status} />
                      </div>
                      <p className="mt-1 text-sm text-ink-soft">
                        {formatNaira(g.potKobo)} pot · {g.seats} members ·{" "}
                        {FREQUENCY_LABEL[g.frequency]?.toLowerCase() ?? g.frequency}
                      </p>
                    </div>
                    <LuChevronRight
                      aria-hidden
                      className="shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            {circles.length > 3 && (
              <Link
                to={routes.circles}
                className="mt-4 inline-block font-semibold text-leaf-deep hover:underline"
              >
                See all circles
              </Link>
            )}
          </>
        )}
      </section>
    </div>
  );
}
