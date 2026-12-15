export type SavingsStatus = "ACTIVE" | "TARGET_REACHED" | "COMPLETED" | "CANCELLED";
export type Frequency = "DAILY" | "WEEKLY" | "MONTHLY";
export type DepositStatus = "PENDING" | "PAID" | "OVERDUE";

export type SavingsListItem = {
  id: string;
  name: string;
  status: SavingsStatus;
  targetKobo: number;
  frequency: Frequency;
  unlockRule: string;
  paidKobo: number;
  progressPercent: number;
  nextUnpaidDeposit: { amountKobo: number; dueAt: string; status: DepositStatus } | null;
};

export type SavingsList = {
  data: SavingsListItem[];
  page: number;
  totalPages: number;
};

export type Deposit = {
  id: string;
  sequence: number;
  amountKobo: number;
  dueAt: string;
  status: DepositStatus;
  paidAt: string | null;
};

export type SavingsDetail = {
  id: string;
  name: string;
  targetKobo: number;
  frequency: Frequency;
  startDate: string;
  endDate: string;
  unlockRule: string;
  status: SavingsStatus;
  targetReachedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  deposit: Deposit[];
  paidKobo: number;
  progressPercent: number;
};

export type PayInit = { reference: string; authorizationUrl: string; amountKobo: number };
export type WithdrawResult = { payoutId: string; status: string; amountKobo: number };

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  DAILY: "Every day",
  WEEKLY: "Every week",
  MONTHLY: "Every month",
};

export const STATUS_LABEL: Record<SavingsStatus, string> = {
  ACTIVE: "Saving",
  TARGET_REACHED: "Ready to withdraw",
  COMPLETED: "Paid out",
  CANCELLED: "Cancelled",
};
