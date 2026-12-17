import { useQuery } from "@tanstack/react-query";
import {
  circleKeys,
  fetchGroup,
  fetchGroups,
  fetchMyInstallments,
  fetchMyInvites,
  fetchSentInvites,
} from "./api";

export const useGroups = (scope: "current" | "ended") =>
  useQuery({
    queryKey: circleKeys.list(scope),
    queryFn: () => fetchGroups(scope),
  });

export const useGroup = (id: string) =>
  useQuery({
    queryKey: circleKeys.detail(id),
    queryFn: () => fetchGroup(id),
    enabled: id !== "",
  });

/** Only the host can list a group's sent invites, so this succeeding also tells us the person is the host. */
export const useSentInvites = (id: string) =>
  useQuery({
    queryKey: circleKeys.sent(id),
    queryFn: () => fetchSentInvites(id),
    enabled: id !== "",
  });

export const useMyInvites = () =>
  useQuery({ queryKey: circleKeys.invites, queryFn: fetchMyInvites });

export const useMyInstallments = (
  groupId: string,
  options?: { enabled?: boolean; refetchInterval?: number | false },
) =>
  useQuery({
    queryKey: circleKeys.installments(groupId),
    queryFn: () => fetchMyInstallments(groupId),
    ...options,
    enabled: groupId !== "" && (options?.enabled ?? true),
  });
