import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Alert({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert" className={cn("rounded-lg border border-destructive/35 bg-destructive/5 p-4 text-sm leading-6 outline-offset-4", className)} {...props} />;
}
