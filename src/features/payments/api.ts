import { api } from "@/lib/api";
import { asList } from "@/lib/lists";

export type Payment = {
  id: string;
  reference: string;
  amountKobo: number;
  status: string;
  installmentId?: string | null;
  savingsDepositId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  installment?: { cycle?: { number?: number; group?: { name?: string } | null } | null } | null;
  savingsDeposit?: { goal?: { name?: string } | null } | null;
};

export const paymentKeys = { all: ["payments"] as const };

export async function fetchPayments() {
  return asList<Payment>(await api("/payments"));
}

export function verifyPayment(reference: string) {
  return api(`/payments/${reference}/verify`, { method: "POST" });
}

export function describePayment(p: Payment): string {
  const goal = p.savingsDeposit?.goal?.name;
  if (goal) return `Savings: ${goal}`;
  if (p.savingsDepositId) return "Savings deposit";
  const group = p.installment?.cycle?.group?.name;
  if (group) return `Circle: ${group}`;
  return "Circle payment";
}
