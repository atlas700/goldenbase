import type { Metadata } from "next";
import Link from "next/link";
import { safeServerError } from "@/diagnostics/server";
import { T } from "gt-next";
import { getGT, getLocale } from "gt-next/server";
import { SignOut } from "@/auth/components";
import { requireSession } from "@/auth/server";
import { getOnboardingRequest } from "@/db/onboarding";
import { LocalePicker } from "../_components/locale-picker";
import { OnboardingForm } from "./_components/onboarding-form";
import { Brand, Panel } from "@/components/workspace";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Set up your business") };
}

export default async function OnboardingPage() {
  const { userId } = await requireSession();
  const locale = await getLocale();
  let request;
  try {
    request = await getOnboardingRequest(userId);
  } catch (error) {
    throw safeServerError("Business setup unavailable.", error);
  }
  const initialValues = request ? {
    name: request.name,
    businessType: request.businessType,
    timezone: request.timezone,
    baseCurrency: request.baseCurrency,
    locale: request.locale,
  } : { name: "", businessType: "", timezone: "Asia/Kabul", baseCurrency: "AFN", locale };

  return (
    <main className="min-h-dvh bg-page px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <Brand compact />
          <div className="flex flex-wrap gap-2"><ThemeToggle /><LocalePicker /><SignOut /></div>
        </header>
        <Panel className="space-y-4" aria-labelledby="onboarding-title">
          <h1 id="onboarding-title" className="text-2xl font-semibold text-ink ltr:tracking-tight"><T>Set up your business</T></h1>
          <p className="text-sm leading-6 text-ink-muted"><T>Create your business workspace. If setup is interrupted, return here to continue with the same details.</T></p>
          <Button asChild variant="outline" className="max-w-full whitespace-normal text-start">
            <Link href="/join" prefetch={false}><T>Joining an existing business? Open staff access.</T></Link>
          </Button>
          <OnboardingForm initialValues={initialValues} resuming={request !== null} />
        </Panel>
      </div>
    </main>
  );
}
