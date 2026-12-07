import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const inputClass = "min-h-11 w-full min-w-0 rounded-lg border border-input bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-muted focus-visible:border-ring disabled:cursor-not-allowed disabled:bg-page disabled:opacity-60 read-only:bg-page aria-invalid:border-destructive sm:text-sm";

export function Input({ className, type, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" type={type} className={cn(inputClass, className)} {...props} />;
}
