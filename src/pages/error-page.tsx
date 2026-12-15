import { Button } from "@/components/ui/button";

export function ErrorPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <h1 className="font-display text-3xl font-bold">Something broke on our side</h1>
        <p className="mt-2 text-ink-soft">Reload the page. If it keeps happening, try again in a few minutes.</p>
        <Button className="mt-6" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </div>
    </div>
  );
}
