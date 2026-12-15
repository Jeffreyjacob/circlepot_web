import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/app-layout";
import { PublicLayout } from "@/components/layout/public-layout";
import { Spinner } from "@/components/ui/spinner";
import { GuestOnly, RequireAuth } from "@/features/auth/guards";
import { ErrorPage } from "@/pages/error-page";
import { routes } from "./routes";

const LandingPage = lazy(() => import("@/pages/landing-page").then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import("@/features/auth/pages/login-page").then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("@/features/auth/pages/register-page").then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/forgot-password-page").then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/reset-password-page").then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import("@/features/auth/pages/verify-email-page").then((m) => ({ default: m.VerifyEmailPage })));
const DashboardPage = lazy(() => import("@/pages/app/dashboard-page").then((m) => ({ default: m.DashboardPage })));
const ComingSoonPage = lazy(() => import("@/pages/app/coming-soon-page").then((m) => ({ default: m.ComingSoonPage })));
const NotFoundPage = lazy(() => import("@/pages/not-found-page").then((m) => ({ default: m.NotFoundPage })));

function Loading() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-leaf-deep">
      <Spinner />
    </div>
  );
}

const page = (node: React.ReactNode) => <Suspense fallback={<Loading />}>{node}</Suspense>;

// Links in reminder emails point at /savings/:id and /groups/:id. Send them into the app.
function RedirectTo({ base }: { base: string }) {
  const { id } = useParams();
  return <Navigate to={`${base}/${id}`} replace />;
}

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: page(<LandingPage />) },
          { path: "verify-email", element: page(<VerifyEmailPage />) },
          { path: "reset-password", element: page(<ResetPasswordPage />) },
          { path: "*", element: page(<NotFoundPage />) },
        ],
      },
      {
        element: <GuestOnly />,
        children: [
          { path: "login", element: page(<LoginPage />) },
          { path: "register", element: page(<RegisterPage />) },
          { path: "forgot-password", element: page(<ForgotPasswordPage />) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: "app",
            element: <AppLayout />,
            children: [
              { index: true, element: page(<DashboardPage />) },
              { path: "savings", element: page(<ComingSoonPage title="Savings" />) },
              { path: "circles", element: page(<ComingSoonPage title="Circles" />) },
              { path: "payments", element: page(<ComingSoonPage title="Payments" />) },
              { path: "payouts", element: page(<ComingSoonPage title="Payouts" />) },
              { path: "accounts", element: page(<ComingSoonPage title="Bank accounts" />) },
              { path: "*", element: page(<NotFoundPage />) },
            ],
          },
          { path: "savings/:id", element: <RedirectTo base={routes.savings} /> },
          { path: "groups/:id", element: <RedirectTo base={routes.circles} /> },
        ],
      },
    ],
  },
]);
