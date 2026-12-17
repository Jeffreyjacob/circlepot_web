import { api } from "@/lib/api";

export const registerRequest = (body: { name: string; email: string; password: string }) =>
  api<{ message: string }>("/auth/register", { method: "POST", body, auth: false });

export const verifyEmailRequest = (token: string) =>
  api<{ message: string }>("/auth/verify-email", { method: "POST", body: { token }, auth: false });

export const forgotPasswordRequest = (email: string) =>
  api<{ message: string }>("/auth/forget-password", { method: "POST", body: { email }, auth: false });

export const resetPasswordRequest = (token: string, password: string) =>
  api<{ message: string }>("/auth/reset-password", { method: "POST", body: { token, password }, auth: false });
