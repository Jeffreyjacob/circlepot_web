import { api } from "@/lib/api";
import type { Group, Invite } from "./types";

export const circleKeys = {
  all: ["circles"] as const,
  list: (scope: "current" | "ended") => ["circles", "list", scope] as const,
  detail: (id: string) => ["circles", "detail", id] as const,
  sent: (id: string) => ["circles", "sent-invites", id] as const,
  invites: ["invites"] as const,
  installments: (id: string) => ["circles", "installments", id] as const,
};

/** Lists come back either as a plain array or wrapped as { data: [...] }. Accept both. */
export function asList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === "object") {
    const r = res as { data?: unknown; items?: unknown };
    if (Array.isArray(r.data)) return r.data as T[];
    if (Array.isArray(r.items)) return r.items as T[];
  }
  return [];
}

/** A list row may be the group itself or a membership holding the group. */
export function groupOf(item: unknown): Group {
  const row = item as { group?: Group };
  return (row.group ?? item) as Group;
}

export async function fetchGroups(scope: "current" | "ended") {
  return asList<unknown>(await api("/groups", { query: { scope } })).map(
    groupOf,
  );
}

export async function fetchGroup(id: string) {
  const res = await api<unknown>(`/groups/${id}`);
  return groupOf(res);
}

export type CreateGroupInput = {
  name: string;
  potKobo: number;
  seats: number;
  frequency: string;
  startDate: string;
  endDate: string;
  heldPercent: number;
  lateFeeKobo: number;
  acceptRules: boolean;
};

export function createGroup(input: CreateGroupInput) {
  return api<Partial<Group>>("/groups", { method: "POST", body: input });
}

export function sendInvite(groupId: string, email: string) {
  return api(`/groups/${groupId}/invite`, { method: "POST", body: { email } });
}

export async function fetchSentInvites(groupId: string) {
  return asList<Invite>(await api(`/groups/${groupId}/invite`));
}

export async function fetchMyInvites() {
  return asList<Invite>(await api("/invites"));
}

export function acceptInvite(id: string) {
  return api(`/invites/${id}/accept`, {
    method: "POST",
    body: { acceptRules: true },
  });
}

export function declineInvite(id: string) {
  return api(`/invites/${id}/decline`, { method: "POST" });
}

export function setPayoutOrder(groupId: string, membershipIds: string[]) {
  return api(`/groups/${groupId}/order`, {
    method: "PUT",
    body: { membershipIds },
  });
}

export function startGroup(groupId: string) {
  return api<{ status: string; cycle?: number; installments?: number }>(
    `/groups/${groupId}/start`,
    { method: "POST" },
  );
}

export function cancelGroup(groupId: string) {
  return api(`/groups/${groupId}/cancel`, { method: "POST" });
}

export type Installment = {
  id: string;
  sequence: number;
  amountKobo: number;
  lateFeeKobo?: number;
  dueAt: string;
  status: "PENDING" | "PAID" | "OVERDUE";
  paidAt?: string | null;
  cycle?: { number?: number; startsAt?: string; endsAt?: string } | null;
};

export async function fetchMyInstallments(groupId: string) {
  return asList<Installment>(await api(`/groups/${groupId}/my-installments`));
}

export type InstallmentPayInit = {
  reference: string;
  authorizationUrl: string;
};

export async function payInstallment(id: string): Promise<InstallmentPayInit> {
  const res = await api<Record<string, unknown>>(`/installments/${id}/pay`, {
    method: "POST",
  });
  const url = (res.authorizationUrl ?? res.authorization_url) as
    | string
    | undefined;
  const reference = res.reference as string | undefined;
  if (!url || !reference)
    throw new Error("The payment page link is missing from the response.");
  return { reference, authorizationUrl: url };
}
