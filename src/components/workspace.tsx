import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft, Sprout } from "lucide-react";
import Link from "next/link";
import { T } from "gt-next";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return <Button asChild variant="ghost" className="-ms-2 px-2">
    <Link href={href}><ArrowLeft className="rtl:-scale-x-100" aria-hidden="true" />{children}</Link>
  </Button>;
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return <span className="flex items-center gap-3">
    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface text-primary"><Sprout className="size-5" aria-hidden="true" /></span>
    <span className="text-start"><span className="block text-base font-semibold ltr:tracking-tight">GoldenBase</span>
      {!compact && <span className="block text-xs font-normal tracking-normal text-ink-muted"><T>Trading workspace</T></span>}
    </span>
  </span>;
}

export function PageHeader({ title, description, action, eyebrow }: { title: ReactNode; description?: ReactNode; action?: ReactNode; eyebrow?: ReactNode }) {
  return <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
    <div className="min-w-0 max-w-2xl">
      {eyebrow && <p className="mb-2 text-xs font-medium text-ink-muted">{eyebrow}</p>}
      <h1 className="text-2xl font-semibold text-ink ltr:tracking-tight rtl:leading-relaxed">{title}</h1>
      {description && <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>}
    </div>
    {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
  </header>;
}

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("rounded-lg border border-border bg-surface p-4 sm:p-5", className)} {...props} />;
}

export function StatusBadge({ active }: { active: boolean }) {
  return <Badge className={active ? "bg-success/8 text-success" : undefined}>
    <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{active ? <T>Active</T> : <T>Inactive</T>}
  </Badge>;
}
