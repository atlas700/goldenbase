import type { ReactNode } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { T } from "gt-next";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Panel } from "@/components/workspace";
import { errorReference } from "@/diagnostics/failure";

export function LoadingState({ children }: { children: ReactNode }) {
  return <div role="status" className="space-y-4">
    <p className="flex items-center gap-3 text-sm text-ink-muted"><LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />{children}</p>
    <div aria-hidden="true" className="divide-y divide-border rounded-lg border border-border bg-surface">
      <div className="px-4 py-3"><Skeleton className="h-4 w-1/4" /></div>
      {[1, 2, 3].map((row) => <div key={row} className="flex items-center justify-between gap-4 p-4">
        <Skeleton className="h-4 w-2/5" /><Skeleton className="h-4 w-1/5" />
      </div>)}
    </div>
  </div>;
}

export function ErrorReference({ error }: { error?: unknown }) {
  const reference = errorReference(error);
  return reference ? <p className="text-sm text-ink-muted"><T>Reference:</T> <bdi dir="ltr">{reference}</bdi></p> : null;
}

export function ErrorState({ children, retry, error }: { children: ReactNode; retry: () => void; error?: unknown }) {
  return <Panel className="flex max-w-xl flex-col items-start gap-4">
    <Alert role="alert" className="flex w-full items-start gap-3">
      <AlertCircle className="mt-1 size-4 shrink-0 text-destructive" aria-hidden="true" />
      <p>{children}</p>
    </Alert>
    <ErrorReference error={error} />
    <Button type="button" variant="outline" onClick={retry}><T>Try again</T></Button>
  </Panel>;
}
