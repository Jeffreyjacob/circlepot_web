import { Link } from "react-router-dom";
import { routes } from "@/app/routes";
import { RingMark } from "@/components/brand/ring-mark";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <RingMark size={64} dots={6} active={3} className="mx-auto" />
        <h1 className="mt-6 font-display text-3xl font-bold">That page isn't in the circle</h1>
        <p className="mt-2 text-ink-soft">The address may be mistyped, or the page has moved.</p>
        <Button asChild className="mt-6">
          <Link to={routes.landing}>Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
