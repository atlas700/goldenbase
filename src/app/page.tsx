import Link from "next/link";
import { T } from "gt-next";
import { LocalePicker } from "./_components/locale-picker";
import { Brand, Panel } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { ArrowRight, Boxes, ReceiptText, ShoppingCart } from "lucide-react";
import { getSession } from "@/auth/server";
import { SignOut } from "@/auth/components";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function Home() {
  const session = await getSession();
  return (
    <div className="min-h-dvh bg-page">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-8">
        <Brand />
        <div className="ms-auto flex max-w-full flex-wrap items-center gap-2"><ThemeToggle /><LocalePicker />{session && <SignOut />}</div>
      </header>
      <main className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <section>
          <h1 className="max-w-xl text-4xl font-semibold text-ink ltr:tracking-tight rtl:leading-relaxed sm:text-5xl"><T>Purchases, stock, and supplier balances.</T></h1>
          <p className="mt-4 max-w-md text-base leading-7 text-ink-muted"><T>A workspace for grain and mixed-goods wholesalers.</T></p>
          <div className="mt-6 flex flex-wrap gap-2">
            {!session && <Button asChild className="px-6"><Link href="/sign-in"><T>Sign in</T><ArrowRight aria-hidden="true" className="rtl:-scale-x-100" /></Link></Button>}
            <Button asChild variant={session ? "default" : "outline"}><Link href="/dashboard" prefetch={false}><T>Open workspace</T></Link></Button>
          </div>
          <p className="mt-5 text-sm text-ink-muted"><T>Joining your team?</T> <Link href="/join" prefetch={false} className="inline-flex min-h-11 items-center font-medium text-primary hover:underline"><T>Staff access</T></Link></p>
        </section>
        <Panel className="p-0 sm:p-0" aria-labelledby="workspace-intro">
          <h2 id="workspace-intro" className="border-b border-border px-4 py-3 text-sm font-semibold"><T>From purchase to payment</T></h2>
          <ul className="divide-y divide-border">
            <li className="flex gap-3 p-4"><ShoppingCart className="mt-1 size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div><h3 className="text-sm font-semibold"><T>Agree the purchase</T></h3><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Record the supplier, price, and local weight measure.</T></p></div></li>
            <li className="flex gap-3 p-4"><Boxes className="mt-1 size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div><h3 className="text-sm font-semibold"><T>Accept the delivery</T></h3><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Record accepted stock and the amount owed to the supplier.</T></p></div></li>
            <li className="flex gap-3 p-4"><ReceiptText className="mt-1 size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div><h3 className="text-sm font-semibold"><T>Settle the balance</T></h3><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Record cash paid and trace it back to accepted receipts.</T></p></div></li>
          </ul>
        </Panel>
      </main>
    </div>
  );
}
