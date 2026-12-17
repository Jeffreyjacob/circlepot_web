import { cn } from "@/lib/utils";
import { STATUS_LABEL, type DepositStatus, type SavingsStatus } from "../types";

const base =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold";

const goalTone: Record<SavingsStatus, string> = {
  ACTIVE: "bg-mint text-leaf-ink",
  TARGET_REACHED: "bg-gold/20 text-[#6b4d05]",
  COMPLETED: "bg-line text-ink",
  CANCELLED: "bg-danger-bg text-danger",
};

export function GoalStatusBadge({ status }: { status: SavingsStatus }) {
  return (
    <span className={cn(base, goalTone[status])}>{STATUS_LABEL[status]}</span>
  );
}

const depositTone: Record<DepositStatus, string> = {
  PAID: "bg-mint text-leaf-ink",
  PENDING: "bg-paper text-ink-soft ring-1 ring-line",
  OVERDUE: "bg-danger-bg text-danger",
};
const depositLabel: Record<DepositStatus, string> = {
  PAID: "Paid",
  PENDING: "Upcoming",
  OVERDUE: "Overdue",
};

export function DepositStatusBadge({ status }: { status: DepositStatus }) {
  return (
    <span className={cn(base, depositTone[status])}>
      {depositLabel[status]}
    </span>
  );
}
