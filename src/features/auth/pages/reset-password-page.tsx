import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError } from "@/lib/api";
import { resetPasswordRequest } from "../api";
import { AuthLayout } from "../components/auth-layout";
import { resetSchema, type ResetValues } from "../schemas";

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) });

  const onSubmit = handleSubmit(async (values) => {
    if (!token) return;
    setError(null);
    try {
      const res = await resetPasswordRequest(token, values.password);
      toast.success(res?.message ?? "Password updated. Please log in with your new password.");
      navigate(routes.login, {
        replace: true,
        state: { notice: "Password updated. Log in with your new password." },
      });
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Something went wrong. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  if (!token) {
    return (
      <AuthLayout title="This link doesn't work">
        <Alert tone="error">The reset link is missing its token. Request a new one.</Alert>
        <Button asChild size="lg" className="mt-8 w-full">
          <Link to={routes.forgotPassword}>Request a new link</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="New password" error={errors.password?.message} hint="At least 10 characters.">
          {(p) => <PasswordInput {...p} autoComplete="new-password" {...register("password")} />}
        </Field>
        <Field label="Confirm new password" error={errors.confirm?.message}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" {...register("confirm")} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
