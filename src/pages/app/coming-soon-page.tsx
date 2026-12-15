export function ComingSoonPage({ title }: { title: string }) {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="mt-2 max-w-prose text-ink-soft">This screen is the next one we build.</p>
    </div>
  );
}
