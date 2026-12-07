import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table role="table" data-slot="table" className={cn("w-full text-start text-sm", className)} {...props} />;
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th role="columnheader" scope="col" data-slot="table-head" className={cn("px-4 py-3 text-start text-xs font-medium text-ink-muted", className)} {...props} />;
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td role="cell" data-slot="table-cell" className={cn("min-w-0 text-start wrap-anywhere md:px-4 md:py-3", className)} {...props} />;
}
