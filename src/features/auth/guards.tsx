import { Navigate, Outlet, useLocation } from "react-router-dom";
import { routes } from "@/app/routes";
import { BootScreen } from "@/components/boot-screen";
import { useAuthStore } from "./store";

/** Pages that need a logged-in person. Everyone else is sent to log in, then back here. */
export function RequireAuth() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();
  if (status === "loading") return <BootScreen />;
  if (status === "anon") {
    return <Navigate to={routes.login} replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

/** Log in, sign up and forgot password. Someone who is already logged in goes to the app. */
export function GuestOnly() {
  const status = useAuthStore((s) => s.status);
  if (status === "loading") return <BootScreen />;
  if (status === "authed") return <Navigate to={routes.app} replace />;
  return <Outlet />;
}
