import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { T } from "gt-next";
import { SignIn } from "@/auth/components";
import { getSession } from "@/auth/server";
import { Brand } from "@/components/workspace";
import { LocalePicker } from "@/app/_components/locale-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Sign in") };
}

export default async function SignInPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <main className="mx-auto min-h-dvh max-w-2xl space-y-8 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <Link href="/" className="inline-flex min-h-11 items-center"><Brand compact /></Link>
        <div className="flex flex-wrap gap-2"><ThemeToggle /><LocalePicker /></div>
      </header>
      <section
        className="mx-auto flex w-full max-w-md flex-col items-center gap-4"
        aria-labelledby="sign-in-heading"
      >
        <h1
          id="sign-in-heading"
          className="text-center text-2xl font-semibold text-ink ltr:tracking-tight"
        >
          <T>Sign in to your workspace</T>
        </h1>
        <SignIn withSignUp={false} transferable={false} appearance={{
          variables: {
            colorBackground: "var(--surface)",
            colorForeground: "var(--ink)",
            colorMuted: "var(--muted)",
            colorMutedForeground: "var(--ink-muted)",
            colorPrimary: "var(--primary)",
            colorPrimaryForeground: "var(--on-primary)",
            colorBorder: "var(--input)",
            colorRing: "var(--ring)",
            colorInput: "var(--page)",
            colorInputForeground: "var(--ink)",
            colorDanger: "var(--destructive)",
            borderRadius: "var(--radius)",
          },
          elements: { rootBox: "max-w-full", cardBox: "max-w-full shadow-none border border-border" },
        }} />
        <Button asChild variant="ghost"><Link href="/"><T>Return to home</T></Link></Button>
      </section>
    </main>
  );
}
