"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionFailure } from "@/diagnostics/server";
import { requireSession } from "@/auth/server";
import { sendWorkspaceMessage, type MessagingState } from "@/db/messages";

export async function sendMessage(_previous: MessagingState, formData: FormData): Promise<MessagingState> {
  let result: MessagingState;
  try {
    await requireSession();
    const fields = ["mode", "requestId", "target", "body"] as const;
    const input = formData instanceof FormData && fields.every((field) => formData.getAll(field).length <= 1)
      ? Object.fromEntries(fields.map((field) => [field, formData.get(field)])) : null;
    result = await sendWorkspaceMessage(input);
    if (result.status === "success") revalidatePath("/messages");
  } catch (error) {
    return actionFailure("workspace_message_failed", "send", error);
  }
  if (result.status === "success") {
    const requestId = formData.get("requestId");
    redirect(`/messages?thread=${result.threadId}&sent=${encodeURIComponent(String(requestId))}#message-compose`);
  }
  return result;
}
