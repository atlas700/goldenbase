import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table role="table" data-slot="table" className={cn("block w-full text-start text-sm md:table md:table-fixed", className)} {...props} />;
}

export function TableHeader(props: ComponentProps<"thead">) {
  return <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group" {...props} />;
}

export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody role="rowgroup" className="block divide-y divide-border md:table-row-group md:border-t md:border-border" {...props} />;
}

export function TableRow(props: ComponentProps<"tr">) {
  return <tr role="row" className="grid grid-cols-2 items-start gap-x-4 gap-y-2 px-4 py-3 hover:bg-page focus-within:bg-page md:table-row" {...props} />;
}

export function TableRowHead(props: ComponentProps<"th">) {
  return <th role="rowheader" scope="row" className="col-span-2 min-w-0 text-start font-medium wrap-anywhere md:px-4 md:py-2" {...props} />;
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th role="columnheader" scope="col" data-slot="table-head" className={cn("px-4 py-3 text-start text-xs font-medium text-ink-muted", className)} {...props} />;
}

export function TableCell({ className, mobileLabel, children, ...props }: ComponentProps<"td"> & { mobileLabel?: ReactNode }) {
  return <td role="cell" data-slot="table-cell" className={cn("min-w-0 text-start wrap-anywhere md:px-4 md:py-3", className)} {...props}>
    {mobileLabel && <span aria-hidden="true" className="mb-0.5 block text-xs text-ink-muted md:hidden">{mobileLabel}</span>}
    {children}
  </td>;
}
