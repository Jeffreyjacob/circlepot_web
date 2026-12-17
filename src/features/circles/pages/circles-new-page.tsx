import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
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
import { circleKeys, createGroup } from "../api";
import { createGroupSchema, type CreateGroupValues } from "../schemas";

export function CirclesNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      pot: "",
      seats: "5",
      frequency: "MONTHLY",
      startDate: todayInputValue(),
      endDate: "",
      heldPercent: "40",
      lateFee: "500",
      acceptRules: false,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    try {
      const group = await createGroup({
        name: v.name,
        potKobo: parseNairaToKobo(v.pot)!,
        seats: Number(v.seats),
        frequency: v.frequency,
        startDate: v.startDate,
        endDate: v.endDate,
        heldPercent: Number(v.heldPercent),
        lateFeeKobo: parseNairaToKobo(v.lateFee)!,
        acceptRules: v.acceptRules,
      });
      await queryClient.invalidateQueries({ queryKey: circleKeys.all });
      toast.success("Circle created. Now invite your members.");
      navigate(group?.id ? routes.circle(group.id) : routes.circles, { replace: true });
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Something went wrong. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  return (
    <div className="max-w-xl">
      <Link to={routes.circles} className="text-sm font-semibold text-leaf-deep hover:underline">
        Back to circles
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold">New circle</h1>
      <p className="mt-1 text-ink-soft">
        You'll be the host. After you create it, invite the people who will fill the seats, set the order they collect
        in, and start it once everyone has joined.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="Circle name" error={errors.name?.message}>
          {(p) => <Input {...p} placeholder="Office ajo" autoComplete="off" {...register("name")} />}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Pot amount (₦)" error={errors.pot?.message} hint="What the collector receives each round.">
            {(p) => <Input {...p} inputMode="decimal" placeholder="100000" autoComplete="off" {...register("pot")} />}
          </Field>
          <Field label="Number of members" error={errors.seats?.message} hint="2 to 20, including you.">
            {(p) => <Input {...p} type="number" inputMode="numeric" min={2} max={20} {...register("seats")} />}
          </Field>
        </div>

        <Field label="How often do rounds happen?" error={errors.frequency?.message}>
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

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Held share (%)"
            error={errors.heldPercent?.message}
            hint="Kept back from each payout to cover missed payments. 35 to 50."
          >
            {(p) => <Input {...p} type="number" inputMode="numeric" min={35} max={50} {...register("heldPercent")} />}
          </Field>
          <Field label="Late fee (₦)" error={errors.lateFee?.message} hint="Charged when a payment is late.">
            {(p) => <Input {...p} inputMode="decimal" autoComplete="off" {...register("lateFee")} />}
          </Field>
        </div>

        <Controller
          control={control}
          name="acceptRules"
          render={({ field }) => (
            <div>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  aria-invalid={Boolean(errors.acceptRules)}
                  className="mt-1 size-5 accent-leaf-deep"
                />
                <span className="text-sm text-ink-soft">
                  I'll pay my share on time. I understand that part of my payout is held back, and that late payments
                  are charged the late fee above.
                </span>
              </label>
              {errors.acceptRules && <p className="mt-1.5 text-sm text-danger">{errors.acceptRules.message}</p>}
            </div>
          )}
        />

        <div className="flex gap-3 pt-2">
          <Button type="submit" size="lg" loading={isSubmitting}>
            Create circle
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link to={routes.circles}>Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
