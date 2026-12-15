import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Alert({
  tone,
  children,
}: {
  tone: "error" | "info";
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-control px-3.5 py-3 text-sm",
        tone === "error" ? "bg-danger-bg text-danger" : "bg-mint text-leaf-ink",
      )}
    >
      {children}
    </div>
  );
}
