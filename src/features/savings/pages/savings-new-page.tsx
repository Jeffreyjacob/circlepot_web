import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ApiError } from "@/lib/api";
import { parseNairaToKobo, todayInputValue } from "@/lib/naira";
import { createSavingsGoal, savingsKeys } from "../api";
import { createGoalSchema, type CreateGoalValues } from "../schemas";

export function SavingsNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateGoalValues>({
    resolver: zodResolver(createGoalSchema),
    defaultValues: { name: "", target: "", frequency: "MONTHLY", startDate: todayInputValue(), endDate: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const goal = await createSavingsGoal({
        name: values.name,
        targetKobo: parseNairaToKobo(values.target)!,
        startDate: values.startDate,
        endDate: values.endDate,
        frequency: values.frequency,
      });
      await queryClient.invalidateQueries({ queryKey: savingsKeys.all });
      toast.success("Goal created");
      navigate(goal?.id ? routes.savingsGoal(goal.id) : routes.savings, { replace: true });
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Something went wrong. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  return (
    <div className="max-w-xl">
      <Link to={routes.savings} className="text-sm font-semibold text-leaf-deep hover:underline">
        Back to savings
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold">New savings goal</h1>
      <p className="mt-1 text-ink-soft">
        Choose a target and a date to reach it by. We split it into deposits, remind you before each one is due, and
        you can withdraw once the target is reached.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="What are you saving for?" error={errors.name?.message}>
          {(p) => <Input {...p} placeholder="New laptop" autoComplete="off" {...register("name")} />}
        </Field>

        <Field label="Target amount (₦)" error={errors.target?.message} hint="Up to ₦10,000,000.">
          {(p) => <Input {...p} inputMode="decimal" placeholder="120000" autoComplete="off" {...register("target")} />}
        </Field>

        <Field label="How often will you pay?" error={errors.frequency?.message}>
          {(p) => (
            <NativeSelect {...p} {...register("frequency")}>
              <option value="DAILY">Every day</option>
              <option value="WEEKLY">Every week</option>
              <option value="MONTHLY">Every month</option>
            </NativeSelect>
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Start date" error={errors.startDate?.message}>
            {(p) => <Input {...p} type="date" min={todayInputValue()} {...register("startDate")} />}
          </Field>
          <Field label="End date" error={errors.endDate?.message}>
            {(p) => <Input {...p} type="date" min={todayInputValue()} {...register("endDate")} />}
          </Field>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" size="lg" loading={isSubmitting}>
            Create goal
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link to={routes.savings}>Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
