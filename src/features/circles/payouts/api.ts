import { api } from "@/lib/api";
import { asPage } from "@/lib/lists";

export type Payout = {
  id: string;
  type: string;
  amountKobo: number;
  heldKobo?: number;
  status: string;
  reference?: string;
  createdAt: string;
  payoutAccount?: { bankName?: string; accountNumber?: string; accountName?: string } | null;
  cycle?: { number?: number; group?: { name?: string } | null } | null;
  savingsGoal?: { name?: string } | null;
};

export type PayoutFilter = "PENDING" | "PROCESSING" | "SUCCESS" | "FAILED" | undefined;

export const payoutKeys = {
  list: (status: PayoutFilter, page: number) => ["payouts", status ?? "all", page] as const,
};

export async function fetchPayouts(status: PayoutFilter, page: number) {
  return asPage<Payout>(await api("/payouts/mine", { query: { status, page, limit: 10 } }));
}

export function describePayout(p: Payout): string {
  if (p.type === "SAVING_WITHDRAWAL") return p.savingsGoal?.name ? `Savings withdrawal: ${p.savingsGoal.name}` : "Savings withdrawal";
  const group = p.cycle?.group?.name;
  const round = p.cycle?.number ? ` (round ${p.cycle.number})` : "";
  if (p.type === "HELD_RELEASE") return group ? `Held share released: ${group}` : "Held share released";
  return group ? `Circle payout: ${group}${round}` : "Circle payout";
}
