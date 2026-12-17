import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
import { AuthLayout } from "../components/auth-layout";
import { loginSchema, type LoginValues } from "../schemas";
import { useAuthStore } from "../store";

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const state = useLocation().state as { from?: string; notice?: string } | null;
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await login(values.email, values.password);
      toast.success("Welcome back");
      navigate(state?.from ?? routes.app, { replace: true });
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Something went wrong. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  return (
    <AuthLayout title="Welcome back" intro="Log in to see your savings and circles.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {state?.notice && <Alert tone="info">{state.notice}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="Email" error={errors.email?.message}>
          {(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}
        </Field>

        <Field label="Password" error={errors.password?.message}>
          {(p) => <PasswordInput {...p} autoComplete="current-password" {...register("password")} />}
        </Field>

        <div className="flex justify-end">
          <Link to={routes.forgotPassword} className="text-sm font-semibold text-leaf-deep hover:underline">
            Forgot your password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        New to Circlepot?{" "}
        <Link to={routes.register} className="font-semibold text-leaf-deep hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
