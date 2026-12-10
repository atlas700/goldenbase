"use client";

import { useActionState, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { T, Var } from "gt-next";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { sendMessage } from "../actions";

export function MessageForm({ mode, requestId, threadId, recipients = [] }: {
  mode: "direct" | "support" | "reply";
  requestId: string;
  threadId?: string;
  recipients?: { id: string; label: string }[];
}) {
  const id = useId();
  const [retryId] = useState(requestId);
  const [body, setBody] = useState("");
  const [target, setTarget] = useState("");
  const [state, submit, pending] = useActionState(sendMessage, { status: "idle" });
  const invalid = state.status === "invalid";
  return <form action={submit} id="message-compose" className="space-y-3 scroll-mt-4" aria-busy={pending}>
    <input type="hidden" name="requestId" value={retryId} />
    <input type="hidden" name="mode" value={mode} />
    {mode === "reply" && <input type="hidden" name="target" value={threadId} />}
    {mode === "direct" && <Field>
      <FieldLabel htmlFor={`${id}-to`}><T>Send to</T></FieldLabel>
      <Select name="target" required value={target} onValueChange={setTarget} disabled={pending}>
        <SelectTrigger id={`${id}-to`}><SelectValue placeholder={<T>Choose a coworker</T>} /></SelectTrigger>
        <SelectContent>{recipients.map((recipient) => <SelectItem key={recipient.id} value={recipient.id}>
          <bdi>{recipient.label}</bdi>
        </SelectItem>)}</SelectContent>
      </Select>
    </Field>}
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={`${id}-body`}><T>Message</T></FieldLabel>
      <Textarea
        id={`${id}-body`} name="body" dir="auto" rows={3} required maxLength={2000} value={body}
        onChange={(event) => setBody(event.target.value)} readOnly={pending} aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-status` : undefined}
      />
    </Field>
    {state.status !== "idle" && state.status !== "success" && <Alert id={`${id}-status`} role="alert">
      {state.status === "invalid" && <T>Enter a message of up to 2,000 characters.</T>}
      {state.status === "unavailable" && <T>This conversation cannot receive messages. Refresh to see the current status.</T>}
      {state.status === "conflict" && <T>A message was already sent from this form. Refresh the conversation before trying again.</T>}
      {state.status === "error" && <T>Sending could not be confirmed. Retry with the same message. Reference: <Var>{state.correlationId}</Var></T>}
    </Alert>}
    <Button type="submit" disabled={pending || (mode === "direct" && !target)}>
      {pending ? <T>Sending…</T> : <T>Send message</T>}
    </Button>
  </form>;
}

export function RefreshMessages() {
  const router = useRouter();
  return <Button type="button" variant="outline" onClick={() => router.refresh()}><T>Refresh</T></Button>;
}
