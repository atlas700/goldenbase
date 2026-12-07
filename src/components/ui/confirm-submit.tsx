"use client";

import { useRef, type ReactNode } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { T } from "gt-next";
import { Button } from "./button";

type ConfirmSubmitProps = {
  confirmation: string;
  children: ReactNode;
  name: string;
  value: string;
  formNoValidate?: boolean;
};

export function ConfirmSubmit({ confirmation, children, ...submission }: ConfirmSubmitProps) {
  const submitter = useRef<HTMLButtonElement>(null);
  // Keep deactivation inert before hydration; confirmation submits the original named control.
  return <AlertDialog.Root>
    <AlertDialog.Trigger asChild>
      <Button type="button" variant="destructive">{children}</Button>
    </AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="fixed inset-0 z-40 bg-ink/35 dark:bg-black/55" />
      <AlertDialog.Content data-slot="alert-dialog-content" className="fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm space-y-3 overflow-y-auto rounded-lg border border-border bg-surface p-4 text-ink shadow-lg">
        <AlertDialog.Title className="text-base font-semibold">{children}</AlertDialog.Title>
        <AlertDialog.Description className="text-sm leading-6 wrap-anywhere text-ink-muted">{confirmation}</AlertDialog.Description>
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <AlertDialog.Cancel asChild><Button type="button" variant="outline"><T>Cancel</T></Button></AlertDialog.Cancel>
          <AlertDialog.Action asChild>
            <Button type="button" variant="destructive" onClick={() => {
              const button = submitter.current;
              button?.form?.requestSubmit(button);
            }}><T>Confirm</T></Button>
          </AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
    <button hidden ref={submitter} type="submit" {...submission} />
  </AlertDialog.Root>;
}
