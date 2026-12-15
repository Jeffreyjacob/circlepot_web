import { Link } from "react-router-dom";
import { routes } from "@/app/routes";
import { AnimationFrame } from "@/components/animation-frame";
import { BigRing } from "@/components/brand/ring-mark";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/format";

const heroAnimation = import.meta.env.VITE_HERO_ANIMATION_URL as string | undefined;

const circleSteps = [
  { title: "Start a circle", body: "Pick the contribution, how often it's paid and how many people take part." },
  { title: "Invite your people", body: "Everyone joins and adds a bank account for their payout." },
  { title: "Everyone pays in", body: "Each round, members pay by card or transfer. Circlepot confirms every payment with Paystack." },
  { title: "One person collects", body: "When the round is complete, the pot goes to that round's collector. Then the next round begins." },
];

// A worked example so people can see how a goal turns into deposits.
const example = { target: 120_000_00, deposits: 6, perDeposit: 20_000_00 };

const handling = [
  {
    title: "Payments are confirmed by Paystack",
    body: "A payment only counts once Paystack tells our server it succeeded, not when a page says so.",
  },
  {
    title: "Paying twice doesn't cost you twice",
    body: "If the same payment arrives more than once, it's counted once and the extra is flagged for a refund.",
  },
  {
    title: "Payouts go to a verified bank account",
    body: "You add an account, we check the name with the bank, and only then can money be sent there.",
  },
  {
    title: "Every movement is written down",
    body: "Deposits, payouts and reversals are recorded in a ledger that is never edited, only added to.",
  },
  {
    title: "A missed payment doesn't stall the circle",
    body: "Each member leaves a small held share. If someone misses a round, it covers the gap so the collector is still paid.",
  },
];

const faqs = [
  {
    q: "Is this real money?",
    a: "No. Circlepot is a portfolio project running on Paystack's test mode. You can use Paystack's test cards and nothing is charged or paid out.",
  },
  {
    q: "What is a savings circle?",
    a: "A group agrees to pay the same amount on a schedule. Each round, one member collects the whole pot, until everyone has had a turn. Many people know it as ajo or esusu.",
  },
  {
    q: "Can I save without a group?",
    a: "Yes. Set a goal, a target amount and how often you want to pay. Circlepot works out the deposits, reminds you before they're due and pays out to your bank account once you reach the target.",
  },
  {
    q: "Why did the first page take a while to load?",
    a: "The server runs on a free plan and sleeps when nobody is using it. The first visit after a quiet spell wakes it up, which can take up to a minute.",
  },
  {
    q: "What happens if someone doesn't pay?",
    a: "Members get a reminder before a payment is due and a notice when it's overdue. The held share then covers a missed round so the collector still gets paid.",
  },
];

export function LandingPage() {
  return (
    <>
      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className="max-w-[14ch] font-display text-[2.75rem] font-bold leading-[1.02] sm:text-6xl">
              Ajo, without the chasing.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg text-[#c3dac9]">
              Save in a circle with friends, family or coworkers, or on your own toward a goal. Circlepot keeps the
              schedule, collects each payment, reminds people and sends the payout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-leaf text-ink hover:bg-[#4ade80]">
                <Link to={routes.register}>Create an account</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="text-paper hover:bg-white/10">
                <Link to="/#circles">See how a circle works</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-[#9fbfa9]">Runs on Paystack test mode. No real money moves.</p>
          </div>

          <AnimationFrame
            src={heroAnimation}
            title="A savings circle: each member pays in and one collects the pot"
            className="mx-auto aspect-square w-full max-w-md"
            fallback={<BigRing />}
          />
        </div>
      </section>

      <section id="circles" className="scroll-mt-20 px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-[20ch] font-display text-4xl font-bold leading-tight">How a circle works</h2>
          <p className="mt-3 max-w-xl text-ink-soft">
            The same idea people have used for generations, with the bookkeeping done for you.
          </p>
          <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {circleSteps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-leaf-deep font-display font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-1 text-ink-soft">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="savings" className="scroll-mt-20 bg-mint/60 px-5 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight">Saving alone? Set a goal.</h2>
            <p className="mt-4 max-w-lg text-ink-soft">
              Choose what you're saving for, the target and how often you'll pay. Circlepot splits it into deposits
              with due dates, reminds you before each one, and pays out to your bank account when you reach the
              target.
            </p>
            <Button asChild className="mt-7">
              <Link to={routes.register}>Start a savings goal</Link>
            </Button>
          </div>

          <div className="rounded-panel bg-surface p-6 shadow-sm ring-1 ring-line">
            <p className="font-display text-lg font-bold">Example: new laptop</p>
            <p className="mt-1 text-sm text-ink-soft">
              Target {formatNaira(example.target)}, paid in {example.deposits} monthly deposits
            </p>
            <div className="mt-5 flex gap-1.5" aria-hidden>
              {Array.from({ length: example.deposits }, (_, i) => (
                <span key={i} className={i < 3 ? "h-2.5 flex-1 rounded-full bg-leaf" : "h-2.5 flex-1 rounded-full bg-line"} />
              ))}
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-ink-soft">Each deposit</dt>
                <dd className="font-display text-2xl font-bold">{formatNaira(example.perDeposit)}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">Saved after 3 deposits</dt>
                <dd className="font-display text-2xl font-bold">{formatNaira(example.perDeposit * 3)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="safety" className="scroll-mt-20 px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-[22ch] font-display text-4xl font-bold leading-tight">How your money is handled</h2>
          <p className="mt-3 max-w-xl text-ink-soft">
            Money apps fail in boring ways: a payment counted twice, a transfer that half-works. These are the rules
            Circlepot follows to avoid them.
          </p>
          <dl className="mt-10 divide-y divide-line border-y border-line">
            {handling.map((h) => (
              <div key={h.title} className="grid gap-1 py-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] md:gap-10">
                <dt className="font-display text-lg font-bold">{h.title}</dt>
                <dd className="text-ink-soft">{h.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-mint/60 px-5 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl font-bold leading-tight">Questions</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold focus-visible:outline-2 focus-visible:outline-leaf-deep">
                  {f.q}
                  <span aria-hidden className="text-2xl text-leaf-deep transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-prose text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-4xl font-bold leading-tight">Start your first circle or goal</h2>
          <p className="mt-3 text-ink-soft">It takes a minute to sign up. Use Paystack test cards to try everything.</p>
          <Button asChild size="lg" className="mt-7">
            <Link to={routes.register}>Create an account</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
