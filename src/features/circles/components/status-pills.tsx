import { cn } from "@/lib/utils";
import { groupStatusLabel, type InviteState } from "../types";

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold";

export function GroupStatusBadge({ status }: { status: string }) {
  const tone =
    status === "ACTIVE"
      ? "bg-mint text-leaf-ink"
      : status === "OPEN"
        ? "bg-gold/20 text-[#6b4d05]"
        : status === "CANCELLED"
          ? "bg-danger-bg text-danger"
          : "bg-line text-ink";
  return <span className={cn(base, tone)}>{groupStatusLabel(status)}</span>;
}

const inviteTone: Record<InviteState, string> = {
  PENDING: "bg-gold/20 text-[#6b4d05]",
  ACCEPTED: "bg-mint text-leaf-ink",
  DECLINED: "bg-line text-ink",
  EXPIRED: "bg-paper text-ink-soft ring-1 ring-line",
};
const inviteLabel: Record<InviteState, string> = {
  PENDING: "Waiting",
  ACCEPTED: "Joined",
  DECLINED: "Declined",
  EXPIRED: "Expired",
};

export function InviteStateBadge({ state }: { state: InviteState }) {
  return <span className={cn(base, inviteTone[state])}>{inviteLabel[state]}</span>;
}
