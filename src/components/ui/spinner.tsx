import { LuLoaderCircle } from "react-icons/lu";
import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return <LuLoaderCircle aria-hidden className={cn("size-4 animate-spin", className)} />;
}
