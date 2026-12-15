import { api } from "@/lib/api";
import type { PayInit, SavingsDetail, SavingsList, SavingsStatus, WithdrawResult } from "./types";

export const savingsKeys = {
  all: ["savings"] as const,
  list: (status: SavingsStatus | undefined, page: number) => ["savings", "list", status ?? "all", page] as const,
  detail: (id: string) => ["savings", "detail", id] as const,
};

export function fetchSavings(status: SavingsStatus | undefined, page: number) {
  return api<SavingsList>("/savings", { query: { status, page, limit: 10 } });
}

export function fetchSavingsGoal(id: string) {
  return api<SavingsDetail>(`/savings/${id}`);
}

export type CreateGoalInput = {
  name: string;
  targetKobo: number;
  startDate: string;
  endDate: string;
  frequency: string;
};

export function createSavingsGoal(input: CreateGoalInput) {
  // "Withdraw when the target is reached" is the only rule the API supports for now.
  return api<SavingsDetail>("/savings", { method: "POST", body: { ...input, unlockRule: "AT_TARGET" } });
}

// Change this one line if the route for paying a deposit is different on your API.
export function payDeposit(goalId: string, depositId: string) {
  return api<PayInit>(`/savings/${goalId}/deposits/${depositId}/pay`, { method: "POST" });
}

export function withdrawGoal(goalId: string) {
  return api<WithdrawResult>(`/savings/${goalId}/withdraw`, { method: "POST" });
}
