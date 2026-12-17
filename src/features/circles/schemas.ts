import { z } from "zod";
import { parseNairaToKobo, todayInputValue } from "@/lib/naira";

// These limits match the API: a pot of ₦1,000 to ₦10,000,000, 2 to 20 seats, 35 to 50 percent held.
export const MIN_POT_KOBO = 100_000;
export const MAX_POT_KOBO = 1_000_000_000;

export const createGroupSchema = z
  .object({
    name: z.string().trim().min(3, "Use at least 3 characters").max(60, "Use 60 characters or fewer"),
    pot: z.string().trim().min(1, "Enter the pot amount"),
    seats: z.string().min(1, "Enter the number of members"),
    frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY"]),
    startDate: z.string().min(1, "Choose a start date"),
    endDate: z.string().min(1, "Choose an end date"),
    heldPercent: z.string().min(1, "Enter a percentage"),
    lateFee: z.string().trim().min(1, "Enter a late fee, or 0 for none"),
    acceptRules: z.boolean().refine((v) => v, "Agree to the circle rules to continue"),
  })
  .superRefine((v, ctx) => {
    const pot = parseNairaToKobo(v.pot);
    if (pot === null || pot < MIN_POT_KOBO || pot > MAX_POT_KOBO) {
      ctx.addIssue({ code: "custom", path: ["pot"], message: "Enter an amount from ₦1,000 to ₦10,000,000" });
    }
    const seats = Number(v.seats);
    if (!Number.isInteger(seats) || seats < 2 || seats > 20) {
      ctx.addIssue({ code: "custom", path: ["seats"], message: "A circle has 2 to 20 members" });
    }
    const held = Number(v.heldPercent);
    if (!Number.isInteger(held) || held < 35 || held > 50) {
      ctx.addIssue({ code: "custom", path: ["heldPercent"], message: "Choose a whole number from 35 to 50" });
    }
    if (parseNairaToKobo(v.lateFee) === null) {
      ctx.addIssue({ code: "custom", path: ["lateFee"], message: "Enter an amount like 500, or 0" });
    }
    if (v.startDate && v.startDate < todayInputValue()) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "The start date can't be in the past" });
    }
    if (v.startDate && v.endDate && v.endDate <= v.startDate) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "The end date must come after the start date" });
    }
  });

export type CreateGroupValues = z.infer<typeof createGroupSchema>;

export const inviteSchema = z.object({ email: z.email("Enter a valid email address") });
export type InviteValues = z.infer<typeof inviteSchema>;
