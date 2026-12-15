import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Shows an animation hosted elsewhere (Lottie, Rive, Spline, a CodePen embed)
 * inside an iframe. Until it loads, or when no address is set, or when the
 * visitor prefers reduced motion, the fallback is shown instead.
 */
export function AnimationFrame({
  src,
  title,
  fallback,
  className,
}: {
  src?: string;
  title: string;
  fallback: ReactNode;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const useIframe = Boolean(src) && !reduceMotion();

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className={cn("absolute inset-0 grid place-items-center transition-opacity duration-500", loaded && "opacity-0")}>
        {fallback}
      </div>
      {useIframe && (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          className={cn("absolute inset-0 size-full border-0 transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")}
        />
      )}
    </div>
  );
}
