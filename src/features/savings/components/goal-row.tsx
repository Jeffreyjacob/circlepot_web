import { Link } from "react-router-dom";
import { LuChevronRight } from "react-icons/lu";
import { routes } from "@/app/routes";
import { cn } from "@/lib/utils";
import { ProgressBar } from "./progress-bar";
import { GoalStatusBadge } from "./status-badge";
import { describeDue, formatNaira } from "@/lib/format";
import { FREQUENCY_LABEL, type SavingsListItem } from "../types";

export function GoalRow({ goal }: { goal: SavingsListItem }) {
  const next = goal.nextUnpaidDeposit;
  return (
    <Link
      to={routes.savingsGoal(goal.id)}
      className="group grid gap-3 px-1 py-5 hover:bg-mint/50 focus-visible:outline-2 focus-visible:outline-leaf-deep sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-8 sm:px-3"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="truncate font-display text-lg font-bold">
            {goal.name}
          </h3>
          <GoalStatusBadge status={goal.status} />
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          {FREQUENCY_LABEL[goal.frequency]} · target{" "}
          {formatNaira(goal.targetKobo)}
        </p>
      </div>

      <div>
        <ProgressBar
          percent={goal.progressPercent}
          label={`${goal.name} progress`}
        />
        <p className="mt-1.5 flex justify-between gap-3 text-sm">
          <span className="tabular font-semibold">
            {formatNaira(goal.paidKobo)} saved
          </span>
          <span className="tabular text-ink-soft">{goal.progressPercent}%</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        {next ? (
          <p className="text-sm">
            <span className="tabular font-semibold">
              {formatNaira(next.amountKobo)}
            </span>{" "}
            <span
              className={cn(
                next.status === "OVERDUE"
                  ? "font-semibold text-danger"
                  : "text-ink-soft",
              )}
            >
              {describeDue(next.dueAt).toLowerCase()}
            </span>
          </p>
        ) : (
          <span />
        )}
        <LuChevronRight
          aria-hidden
          className="text-ink-soft transition-transform group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  );
}
