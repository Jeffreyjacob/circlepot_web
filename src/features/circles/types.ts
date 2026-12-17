import type { Frequency } from "@/features/savings/types";

// The API's list and detail responses aren't documented, so everything beyond the
// basics is optional and the UI only shows what is actually there.
export type Group = {
  id: string;
  name: string;
  status: string;
  potKobo: number;
  seats: number;
  frequency: Frequency;
  startDate: string;
  endDate: string;
  heldPercent?: number;
  lateFeeKobo?: number;
  hostId?: string;
  host?: { name?: string } | null;
  memberships?: Member[];
  members?: Member[];
};

export type Member = {
  id: string;
  status?: string;
  payoutOrder?: number | null;
  user?: { name?: string; email?: string } | null;
  name?: string;
};

export type Invite = {
  id: string;
  email?: string;
  groupId?: string;
  createdAt?: string;
  expiresAt: string;
  acceptedAt: string | null;
  declinedAt: string | null;
  group?: Partial<Group> | null;
  invitedBy?: { name?: string } | null;
};

export type InviteState = "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED";

export function inviteState(i: Pick<Invite, "acceptedAt" | "declinedAt" | "expiresAt">): InviteState {
  if (i.acceptedAt) return "ACCEPTED";
  if (i.declinedAt) return "DECLINED";
  if (new Date(i.expiresAt).getTime() <= Date.now()) return "EXPIRED";
  return "PENDING";
}

export const GROUP_STATUS_LABEL: Record<string, string> = {
  OPEN: "Filling up",
  ACTIVE: "Running",
  COMPLETED: "Finished",
  CANCELLED: "Cancelled",
};

export const groupStatusLabel = (status: string) => GROUP_STATUS_LABEL[status] ?? status;
