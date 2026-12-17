import { z } from "zod";
import { parseNairaToKobo, todayInputValue } from "@/lib/naira";

// The API stores money as a 32-bit whole number of kobo, so the biggest target is about ₦21 million.
// We stop at ₦10 million to stay well inside that.
export const MAX_TARGET_KOBO = 10_000_000_00;

export const createGoalSchema = z
  .object({
    name: z.string().trim().min(2, "Give the goal a name").max(60, "Use 60 characters or fewer"),
    target: z.string().trim().min(1, "Enter the amount you want to save"),
    frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY"]),
    startDate: z.string().min(1, "Choose a start date"),
    endDate: z.string().min(1, "Choose an end date"),
  })
  .superRefine((v, ctx) => {
    const kobo = parseNairaToKobo(v.target);
    if (kobo === null || kobo <= 0) {
      ctx.addIssue({ code: "custom", path: ["target"], message: "Enter a valid amount, like 120000" });
    } else if (kobo > MAX_TARGET_KOBO) {
      ctx.addIssue({ code: "custom", path: ["target"], message: "The most you can save toward one goal is ₦10,000,000" });
    }
    if (v.startDate && v.startDate < todayInputValue()) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "The start date can't be in the past" });
    }
    if (v.startDate && v.endDate && v.endDate <= v.startDate) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "The end date must come after the start date" });
    }
  });

export type CreateGoalValues = z.infer<typeof createGoalSchema>;
