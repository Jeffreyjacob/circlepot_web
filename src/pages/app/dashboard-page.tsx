import { Link } from "react-router-dom";
import { routes } from "@/app/routes";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/store";

export function DashboardPage() {
  const name = useAuthStore((s) => s.user?.name.split(" ")[0]);
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Hello, {name}</h1>
      <p className="mt-2 max-w-prose text-ink-soft">
        Your savings goals and circles will show up here. Start with a goal you can finish on your own.
      </p>
      <Button asChild className="mt-6">
        <Link to={routes.savings}>Go to savings</Link>
      </Button>
    </div>
  );
}
