// Every address in one place, so a rename is a one-line change.
export const routes = {
  landing: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  verifyEmail: "/verify-email",
  app: "/app",
  savings: "/app/savings",
  circles: "/app/circles",
  payments: "/app/payments",
  payouts: "/app/payouts",
  accounts: "/app/accounts",
} as const;
