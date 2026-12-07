import Link from "next/link";
import type { ReactNode } from "react";
import { T } from "gt-next";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/workspace";

type PlaceholderPageProps = {
  title: ReactNode;
  description: ReactNode;
};

export function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} />
      <Panel className="max-w-xl space-y-4">
        <p className="text-sm leading-6 text-ink-muted">{description}</p>
        <Button asChild variant="outline"><Link href="/dashboard"><ArrowLeft aria-hidden="true" className="rtl:-scale-x-100" /><T>Back to overview</T></Link></Button>
      </Panel>
    </div>
  );
}
