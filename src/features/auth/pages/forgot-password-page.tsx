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
import { ApiError } from "@/lib/api";
import { forgotPasswordRequest } from "../api";
import { AuthLayout } from "../components/auth-layout";
import { forgotSchema, type ForgotValues } from "../schemas";

export function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const res = await forgotPasswordRequest(values.email);
      toast.success(res?.message ?? "If an account exists for that email, we sent a reset link.");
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
          If an account exists for <span className="font-semibold text-ink">{sentTo}</span>, a link to reset the
          password is on its way.
        </p>
        <Button asChild variant="secondary" size="lg" className="mt-8 w-full">
          <Link to={routes.login}>Back to log in</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset your password" intro="Enter your email and we'll send you a link to choose a new one.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Email" error={errors.email?.message}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Send reset link
        </Button>
      </form>
      <p className="mt-6 text-sm">
        <Link to={routes.login} className="font-semibold text-leaf-deep hover:underline">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  );
}
