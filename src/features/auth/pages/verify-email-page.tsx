import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { routes } from "@/app/routes";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { verifyEmailRequest } from "../api";
import { AuthLayout } from "../components/auth-layout";

type State = { kind: "working" } | { kind: "done" } | { kind: "failed"; message: string };

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const started = useRef(false);
  const [state, setState] = useState<State>(
    token
      ? { kind: "working" }
      : { kind: "failed", message: "This link is missing its token. Open the link from your email again." },
  );

  useEffect(() => {
    // The token works once, so make sure development double-rendering can't use it twice.
    if (!token || started.current) return;
    started.current = true;
    verifyEmailRequest(token)
      .then((res) => {
        toast.success(res?.message ?? "Email verified.");
        setState({ kind: "done" });
      })
      .catch((e) => {
        const message = e instanceof ApiError ? e.message : "We couldn't verify your email. Try again.";
        toast.error(message);
        setState({ kind: "failed", message });
      });
  }, [token]);

  return (
    <AuthLayout title={state.kind === "done" ? "Email confirmed" : "Confirming your email"}>
      {state.kind === "working" && (
        <p className="flex items-center gap-2 text-ink-soft">
          <Spinner /> One moment…
        </p>
      )}
      {state.kind === "done" && (
        <>
          <p className="text-ink-soft">Your account is ready. Log in to get started.</p>
          <Button asChild size="lg" className="mt-8 w-full">
            <Link to={routes.login}>Log in</Link>
          </Button>
        </>
      )}
      {state.kind === "failed" && (
        <>
          <Alert tone="error">{state.message}</Alert>
          <Button asChild variant="secondary" size="lg" className="mt-8 w-full">
            <Link to={routes.login}>Back to log in</Link>
          </Button>
        </>
      )}
    </AuthLayout>
  );
}
