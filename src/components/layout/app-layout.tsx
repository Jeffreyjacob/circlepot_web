import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LuBanknote,
  LuHouse,
  LuLandmark,
  LuLogOut,
  LuMail,
  LuMenu,
  LuPiggyBank,
  LuReceipt,
  LuUsers,
  LuX,
} from "react-icons/lu";
import type { IconType } from "react-icons";
import { routes } from "@/app/routes";
import { Wordmark } from "@/components/brand/ring-mark";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuthStore } from "@/features/auth/store";
import { useMyInvites } from "@/features/circles/hooks";
import { inviteState } from "@/features/circles/types";
import { cn } from "@/lib/utils";

const nav: { to: string; label: string; icon: IconType; end?: boolean }[] = [
  { to: routes.app, label: "Home", icon: LuHouse, end: true },
  { to: routes.savings, label: "Savings", icon: LuPiggyBank },
  { to: routes.circles, label: "Circles", icon: LuUsers },
  { to: routes.invites, label: "Invites", icon: LuMail },
  { to: routes.payments, label: "Payments", icon: LuReceipt },
  { to: routes.payouts, label: "Payouts", icon: LuBanknote },
  { to: routes.accounts, label: "Bank accounts", icon: LuLandmark },
];

function NavItems({ onNavigate, pendingInvites = 0 }: { onNavigate?: () => void; pendingInvites?: number }) {
  return (
    <ul className="space-y-1">
      {nav.map(({ to, label, icon: Icon, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-control px-3 py-2.5 font-medium focus-visible:outline-2 focus-visible:outline-leaf-deep",
                isActive
                  ? "bg-mint text-leaf-ink"
                  : "text-ink-soft hover:bg-mint/60 hover:text-ink",
              )
            }
          >
            <Icon size={19} aria-hidden />
            <span className="flex-1">{label}</span>
            {to === routes.invites && pendingInvites > 0 && (
              <span className="tabular inline-flex min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-bold text-ink">
                {pendingInvites}
                <span className="sr-only"> pending</span>
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function AccountBlock() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  return (
    <div className="border-t border-line pt-4">
      <p className="truncate font-semibold">{user?.name}</p>
      <p className="truncate text-sm text-ink-soft">{user?.email}</p>
      <button
        onClick={async () => {
          await logout();
          toast.success("Logged out");
          navigate(routes.login, { replace: true });
        }}
        className="mt-3 flex items-center gap-2 rounded-control px-1 py-1.5 text-sm font-semibold text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-leaf-deep"
      >
        <LuLogOut size={17} aria-hidden /> Log out
      </button>
    </div>
  );
}

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { data: invites } = useMyInvites();
  const pendingInvites = (invites ?? []).filter((i) => inviteState(i) === "PENDING").length;

  // Start each new page at the top, so moving from a long list to a detail page feels right.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-8 border-r border-line bg-surface px-4 py-6 lg:flex">
        <Wordmark className="px-2" />
        <nav aria-label="App" className="flex-1">
          <NavItems pendingInvites={pendingInvites} />
        </nav>
        <AccountBlock />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur lg:hidden">
          <Wordmark />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className="grid size-10 place-items-center rounded-control hover:bg-mint"
              >
                <LuMenu size={22} />
              </button>
            </SheetTrigger>
            <SheetContent title="Menu">
              <div className="mb-6 flex items-center justify-between">
                <Wordmark />
                <SheetClose asChild>
                  <button
                    aria-label="Close menu"
                    className="grid size-10 place-items-center rounded-control hover:bg-mint"
                  >
                    <LuX size={22} />
                  </button>
                </SheetClose>
              </div>
              <nav aria-label="App mobile" className="flex-1">
                <NavItems onNavigate={() => setOpen(false)} pendingInvites={pendingInvites} />
              </nav>
              <AccountBlock />
            </SheetContent>
          </Sheet>
        </header>

        <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
