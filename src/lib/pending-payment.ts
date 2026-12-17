// Paystack sends the person back to /payments/callback with only a reference.
// We remember what they were paying for, so the callback page knows which
// API to ask and where to send them back.
export type PendingPayment = {
  kind: "savings" | "installment";
  returnTo: string;
  label: string;
  /** For savings payments: which goal and deposit, so the callback page can check them. */
  goalId?: string;
  depositId?: string;
  /** For circle payments: which circle and installment. */
  groupId?: string;
  installmentId?: string;
};

const key = (reference: string) => `circlepot:payment:${reference}`;

export function rememberPayment(reference: string, value: PendingPayment) {
  try {
    sessionStorage.setItem(key(reference), JSON.stringify(value));
  } catch {
    // Private mode can block storage. The callback page falls back to asking both APIs.
  }
}

export function recallPayment(reference: string): PendingPayment | null {
  try {
    const raw = sessionStorage.getItem(key(reference));
    return raw ? (JSON.parse(raw) as PendingPayment) : null;
  } catch {
    return null;
  }
}

export function forgetPayment(reference: string) {
  try {
    sessionStorage.removeItem(key(reference));
  } catch {
    // nothing to do
  }
}
