"use client";

import type { ComponentProps } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;

export function SheetContent({ className, dir, ...props }: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/35 dark:bg-black/55" />
      <Dialog.Content
        data-slot="sheet-content"
        dir={dir}
        className={cn("fixed inset-y-0 start-0 z-50 flex w-80 max-w-[calc(100%-2rem)] flex-col border-e border-border bg-sidebar text-ink shadow-lg", className)}
        {...props}
      />
    </Dialog.Portal>
  );
}
