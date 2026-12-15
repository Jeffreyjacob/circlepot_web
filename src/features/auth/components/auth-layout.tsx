import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { routes } from "@/app/routes";
import { BigRing, Wordmark } from "@/components/brand/ring-mark";

export function AuthLayout({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <main className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <Link to={routes.landing} className="w-fit rounded-control focus-visible:outline-2 focus-visible:outline-leaf-deep">
          <Wordmark />
        </Link>
        <div className="my-auto w-full max-w-[26rem] py-10">
          <h1 className="font-display text-[2rem] font-bold leading-tight">{title}</h1>
          {intro && <p className="mt-2 text-ink-soft">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>

      <aside className="hidden flex-col justify-between bg-ink px-14 py-14 text-paper lg:flex">
        <BigRing className="mx-auto mt-6 max-w-[22rem]" />
        <div className="max-w-md">
          <p className="font-display text-3xl font-bold leading-snug">
            Everyone pays in. One person collects each round.
          </p>
          <p className="mt-4 text-[#b9d3c0]">
            Circlepot keeps the schedule, takes the payments and sends the payout, so nobody has to chase anyone.
            Prefer to save alone? Set a goal and a target, and we'll plan the deposits.
          </p>
        </div>
      </aside>
    </div>
  );
}
