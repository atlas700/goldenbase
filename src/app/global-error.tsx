"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { errorReference } from "@/diagnostics/failure";
import { localeCookieName } from "@/lib/locale";
import "./globals.css";

const copy = {
  en: {
    title: "GoldenBase is unavailable",
    message: "Your workspace could not load. Please try again.",
    reference: "Reference:",
    retry: "Try again",
  },
  ps: {
    title: "GoldenBase د لاسرسي وړ نه دی",
    message: "ستاسو کاري ځای بار نشو. بیا هڅه وکړئ.",
    reference: "د تعقیب کوډ:",
    retry: "بیا هڅه وکړئ",
  },
};

// The last-resort page has no locale picker or root providers.
function subscribe() {
  return () => {};
}

function savedPashto() {
  return document.cookie.split(";").some((cookie) => cookie.trim() === `${localeCookieName}=ps-AF`);
}

export default function GlobalError({ error, retry }: { error?: unknown; retry: () => void }) {
  const pashto = useSyncExternalStore(subscribe, savedPashto, () => false);
  const labels = pashto ? copy.ps : copy.en;
  const reference = errorReference(error);
  return <html lang={pashto ? "ps-AF" : "en-US"} dir={pashto ? "rtl" : "ltr"}><body className="min-h-dvh bg-page font-sans text-ink">
    <main className="mx-auto max-w-xl space-y-5 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold">{labels.title}</h1>
      <Alert role="alert">{labels.message}</Alert>
      {reference && <p className="text-sm text-ink-muted">{labels.reference} <bdi dir="ltr">{reference}</bdi></p>}
      <Button type="button" variant="outline" onClick={retry}>{labels.retry}</Button>
    </main>
  </body></html>;
}
