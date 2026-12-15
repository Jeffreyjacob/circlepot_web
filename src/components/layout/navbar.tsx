import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LuMenu, LuX } from "react-icons/lu";
import { routes } from "@/app/routes";
import { Wordmark } from "@/components/brand/ring-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuthStore } from "@/features/auth/store";

const links = [
  { to: "/#circles", label: "Circles" },
  { to: "/#savings", label: "Solo savings" },
  { to: "/#safety", label: "How money is handled" },
  { to: "/#faq", label: "FAQ" },
];

function AuthButtons({ stacked }: { stacked?: boolean }) {
  const status = useAuthStore((s) => s.status);
  // Render nothing while we find out, so logged-in people never see a flash of "Log in".
  if (status === "loading") return null;
  const cls = stacked ? "w-full" : "";
  if (status === "authed") {
    return (
      <Button asChild className={cls}>
        <Link to={routes.app}>Open app</Link>
      </Button>
    );
  }
  return (
    <>
      <Button asChild variant={stacked ? "secondary" : "ghost"} className={cls}>
        <Link to={routes.login}>Log in</Link>
      </Button>
      <Button asChild className={cls}>
        <Link to={routes.register}>Get started</Link>
      </Button>
    </>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to={routes.landing} className="rounded-control focus-visible:outline-2 focus-visible:outline-leaf-deep">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className="text-[0.95rem] font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-leaf-deep"
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <AuthButtons />
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              aria-label="Open menu"
              className="grid size-10 place-items-center rounded-control hover:bg-mint focus-visible:outline-2 focus-visible:outline-leaf-deep md:hidden"
            >
              <LuMenu size={22} />
            </button>
          </SheetTrigger>
          <SheetContent title="Menu">
            <div className="flex items-center justify-between">
              <Wordmark />
              <SheetClose asChild>
                <button aria-label="Close menu" className="grid size-10 place-items-center rounded-control hover:bg-mint">
                  <LuX size={22} />
                </button>
              </SheetClose>
            </div>
            <nav aria-label="Mobile" className="mt-8 flex flex-col">
              {links.map((l) => (
                <SheetClose asChild key={l.to}>
                  <Link to={l.to} className="border-b border-line py-3.5 text-lg font-medium">
                    {l.label}
                  </Link>
                </SheetClose>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2.5" onClick={() => setOpen(false)}>
              <AuthButtons stacked />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
