import { api } from "@/lib/api";
import { asList } from "@/lib/lists";
import type { Bank, PayoutAccount } from "./types";

export const accountKeys = {
  all: ["accounts"] as const,
  banks: ["accounts", "banks"] as const,
};

export async function fetchAccounts() {
  return asList<PayoutAccount>(await api("/payout-accounts"));
}

export async function fetchBanks() {
  const banks = asList<Bank>(await api("/payout-accounts/bank"));
  return banks.filter((b) => b.name && b.code).sort((a, b) => a.name.localeCompare(b.name));
}

export function addAccount(input: { bankCode: string; accountNumber: string }) {
  return api<PayoutAccount>("/payout-accounts", { method: "POST", body: input });
}

export function setDefaultAccount(id: string) {
  return api(`/payout-accounts/${id}/default`, { method: "PATCH" });
}

export function removeAccount(id: string) {
  return api(`/payout-accounts/${id}`, { method: "DELETE" });
}
