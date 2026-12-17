export type PayoutAccount = {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  readyForPayout: boolean;
  isDefault: boolean;
  createdAt?: string;
};

export type Bank = { name: string; code: string };

export const maskAccount = (n: string) => `•••• ${n.slice(-4)}`;
