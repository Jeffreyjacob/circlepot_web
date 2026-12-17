import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchSavings, fetchSavingsGoal, savingsKeys } from "./api";
import type { SavingsStatus } from "./types";

export function useSavingsList(status: SavingsStatus | undefined, page: number) {
  return useQuery({
    queryKey: savingsKeys.list(status, page),
    queryFn: () => fetchSavings(status, page),
    placeholderData: keepPreviousData,
  });
}

export function useSavingsGoal(id: string, options?: { refetchInterval?: number | false }) {
  return useQuery({
    queryKey: savingsKeys.detail(id),
    queryFn: () => fetchSavingsGoal(id),
    enabled: id !== "",
    ...options,
  });
}
