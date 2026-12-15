import { Link } from "react-router-dom";
import { routes } from "@/app/routes";
import { Wordmark } from "@/components/brand/ring-mark";

export function Footer() {
  return (
    <footer className="border-t border-line bg-mint/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-sm text-sm text-ink-soft">
            Rotating savings circles and solo savings goals, with the schedule, payments and payouts handled for you.
          </p>
          <p className="mt-4 max-w-sm rounded-control bg-paper px-3.5 py-2.5 text-sm text-ink-soft">
            This is a portfolio project running on Paystack <strong className="text-ink">test mode</strong>. No real
            money moves.
          </p>
        </div>
        <nav aria-label="Product">
          <p className="font-display font-bold">Product</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link className="hover:text-ink" to="/#circles">Circles</Link></li>
            <li><Link className="hover:text-ink" to="/#savings">Solo savings</Link></li>
            <li><Link className="hover:text-ink" to="/#faq">FAQ</Link></li>
          </ul>
        </nav>
        <nav aria-label="Account">
          <p className="font-display font-bold">Account</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link className="hover:text-ink" to={routes.login}>Log in</Link></li>
            <li><Link className="hover:text-ink" to={routes.register}>Create an account</Link></li>
            <li><Link className="hover:text-ink" to={routes.forgotPassword}>Forgot password</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line py-4 text-center text-sm text-ink-soft">
        © {new Date().getFullYear()} Circlepot
      </div>
    </footer>
  );
}
