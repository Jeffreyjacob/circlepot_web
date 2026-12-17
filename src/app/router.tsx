import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/app-layout";
import { PublicLayout } from "@/components/layout/public-layout";
import { Spinner } from "@/components/ui/spinner";
import { GuestOnly, RequireAuth } from "@/features/auth/guards";
import { ErrorPage } from "@/pages/error-page";
import { routes } from "./routes";

const LandingPage = lazy(() =>
  import("@/pages/landing-page").then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() =>
  import("@/features/auth/pages/login-page").then((m) => ({
    default: m.LoginPage,
  })),
);
const RegisterPage = lazy(() =>
  import("@/features/auth/pages/register-page").then((m) => ({
    default: m.RegisterPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import("@/features/auth/pages/forgot-password-page").then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("@/features/auth/pages/reset-password-page").then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const VerifyEmailPage = lazy(() =>
  import("@/features/auth/pages/verify-email-page").then((m) => ({
    default: m.VerifyEmailPage,
  })),
);
const DashboardPage = lazy(() =>
  import("@/pages/app/dashboard-page").then((m) => ({
    default: m.DashboardPage,
  })),
);
const SavingsListPage = lazy(() =>
  import("@/features/savings/pages/savings-list-page").then((m) => ({
    default: m.SavingsListPage,
  })),
);
const SavingsNewPage = lazy(() =>
  import("@/features/savings/pages/savings-new-page").then((m) => ({
    default: m.SavingsNewPage,
  })),
);
const SavingsDetailPage = lazy(() =>
  import("@/features/savings/pages/savings-detail-page").then((m) => ({
    default: m.SavingsDetailPage,
  })),
);
const PaymentCallbackPage = lazy(() =>
  import("@/features/savings/pages/payment-callback-page").then((m) => ({
    default: m.PaymentCallbackPage,
  })),
);
const CirclesListPage = lazy(() =>
  import("@/features/circles/pages/circles-list-page").then((m) => ({
    default: m.CirclesListPage,
  })),
);
const CirclesNewPage = lazy(() =>
  import("@/features/circles/pages/circles-new-page").then((m) => ({
    default: m.CirclesNewPage,
  })),
);
const CircleDetailPage = lazy(() =>
  import("@/features/circles/pages/circle-detail-page").then((m) => ({
    default: m.CircleDetailPage,
  })),
);
const InvitesPage = lazy(() =>
  import("@/features/circles/pages/invites-page").then((m) => ({
    default: m.InvitesPage,
  })),
);
const AccountsPage = lazy(() =>
  import("@/features/accounts/pages/accounts-page").then((m) => ({
    default: m.AccountsPage,
  })),
);
const PaymentsPage = lazy(() =>
  import("@/features/payments/pages/payments-page").then((m) => ({
    default: m.PaymentsPage,
  })),
);
const PayoutsPage = lazy(() =>
  import("@/features/payouts/pages/payouts-page").then((m) => ({
    default: m.PayoutsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found-page").then((m) => ({ default: m.NotFoundPage })),
);

function Loading() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-leaf-deep">
      <Spinner />
    </div>
  );
}

const page = (node: React.ReactNode) => (
  <Suspense fallback={<Loading />}>{node}</Suspense>
);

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
              { path: "savings", element: page(<SavingsListPage />) },
              { path: "savings/new", element: page(<SavingsNewPage />) },
              { path: "savings/:id", element: page(<SavingsDetailPage />) },
              { path: "circles", element: page(<CirclesListPage />) },
              { path: "circles/new", element: page(<CirclesNewPage />) },
              { path: "circles/:id", element: page(<CircleDetailPage />) },
              { path: "invites", element: page(<InvitesPage />) },
              { path: "payments", element: page(<PaymentsPage />) },
              { path: "payouts", element: page(<PayoutsPage />) },
              { path: "accounts", element: page(<AccountsPage />) },
              { path: "*", element: page(<NotFoundPage />) },
            ],
          },
          {
            // Paystack sends people back here after paying.
            element: <AppLayout />,
            children: [
              {
                path: "payments/callback",
                element: page(<PaymentCallbackPage />),
              },
            ],
          },
          {
            path: "savings/:id",
            element: <RedirectTo base={routes.savings} />,
          },
          { path: "groups/:id", element: <RedirectTo base={routes.circles} /> },
        ],
      },
    ],
  },
]);
