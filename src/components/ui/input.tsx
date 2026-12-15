import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-control border border-line bg-surface px-3.5 text-[0.95rem] text-ink placeholder:text-ink-soft/60 focus-visible:border-leaf-deep focus-visible:outline-2 focus-visible:outline-leaf-deep aria-[invalid=true]:border-danger aria-[invalid=true]:outline-danger",
        className,
      )}
      {...props}
    />
  );
}
