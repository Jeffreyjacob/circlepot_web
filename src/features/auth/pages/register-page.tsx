import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError } from "@/lib/api";
import { registerRequest } from "../api";
import { AuthLayout } from "../components/auth-layout";
import { registerSchema, type RegisterValues } from "../schemas";

export function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const res = await registerRequest(values);
      toast.success(res?.message ?? "Account created. Check your email to verify it.");
      setSentTo(values.email);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Something went wrong. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  if (sentTo) {
    return (
      <AuthLayout title="Check your inbox">
        <p className="text-ink-soft">
          We sent a link to <span className="font-semibold text-ink">{sentTo}</span>. Open it to confirm your email,
          then log in.
        </p>
        <p className="mt-3 text-sm text-ink-soft">Nothing there after a few minutes? Check your spam folder.</p>
        <Button asChild size="lg" className="mt-8 w-full">
          <Link to={routes.login}>Go to log in</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account" intro="Save with friends in a circle, or on your own toward a goal.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="Full name" error={errors.name?.message}>
          {(p) => <Input {...p} autoComplete="name" {...register("name")} />}
        </Field>

        <Field label="Email" error={errors.email?.message}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>

        <Field label="Password" error={errors.password?.message} hint="At least 10 characters.">
          {(p) => <PasswordInput {...p} autoComplete="new-password" {...register("password")} />}
        </Field>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        Already have an account?{" "}
        <Link to={routes.login} className="font-semibold text-leaf-deep hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
