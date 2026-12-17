import type { SelectHTMLAttributes } from "react";
import { LuChevronDown } from "react-icons/lu";
import { cn } from "@/lib/utils";

/** A plain browser select, styled like Input. Works well with keyboards and phones. */
export function NativeSelect({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-11 w-full appearance-none rounded-control border border-line bg-surface pl-3.5 pr-10 text-[0.95rem] text-ink focus-visible:border-leaf-deep focus-visible:outline-2 focus-visible:outline-leaf-deep aria-[invalid=true]:border-danger",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <LuChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
    </div>
  );
}
