import { useEffect, useState } from "react";
import { RingMark } from "./brand/ring-mark";

// The free server sleeps when nobody uses it, so the first load can take a minute.
export function BootScreen() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <RingMark size={56} className="mx-auto" />
        <p className="mt-5 font-display text-lg font-bold">Circlepot</p>
        <p role="status" className="mt-2 max-w-xs text-sm text-ink-soft">
          {slow ? "Waking the server up. After a quiet spell this can take up to a minute." : "Loading…"}
        </p>
      </div>
    </div>
  );
}
