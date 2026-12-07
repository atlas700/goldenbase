"use client";

import { T } from "gt-next";
import { ErrorState } from "@/components/feedback";

export default function OnboardingError({ retry, error }: { retry: () => void; error?: unknown }) {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl space-y-5 px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-semibold"><T>Business setup is unavailable</T></h1>
        <ErrorState error={error} retry={retry}><T>Your saved setup has been kept. Please try again.</T></ErrorState>
    </main>
  );
}
