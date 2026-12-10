import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { Headphones, MessageSquarePlus } from "lucide-react";
import { T } from "gt-next";
import { getGT, getLocale } from "gt-next/server";
import { getWorkspaceMessages } from "@/db/messages";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/workspace";
import { MessageForm, RefreshMessages } from "./_components/message-form";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Messages") };
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const gt = await getGT();
  const [data, locale] = await Promise.all([searchParams.then(getWorkspaceMessages), getLocale()]);
  const { canAdmin, members, membershipId, timezone, view, compose, page, history, sent, threads, moreThreads, conversation } = data;
  const names = new Map(members.map(({ membershipId, displayName }) => [membershipId, displayName]));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: timezone });
  const viewQuery = view === "mine" ? { } : { view };
  const detailOpen = !!(conversation || compose);
  const requestId = randomUUID();

  function nameFor(id: string) {
    return names.get(id) ?? gt("Team member {code}", { code: id.slice(-6) });
  }

  function threadTitle(thread: (typeof threads)[number]) {
    const { firstMemberId, secondMemberId } = thread;
    if (!secondMemberId) return firstMemberId === membershipId ? <T>Support</T> : <bdi>{nameFor(firstMemberId)}</bdi>;
    if (firstMemberId === membershipId || secondMemberId === membershipId) {
      return <bdi>{nameFor(firstMemberId === membershipId ? secondMemberId : firstMemberId)}</bdi>;
    }
    return <><bdi>{nameFor(firstMemberId)}</bdi><span className="px-1 text-ink-muted">/</span><bdi>{nameFor(secondMemberId)}</bdi></>;
  }

  return <div className="min-w-0 space-y-5">
    <PageHeader title={<T>Messages</T>} action={<>
      <RefreshMessages />
      <Button asChild variant="outline"><Link href={{ pathname: "/messages", query: { compose: "support" } }} prefetch={false}>
        <Headphones aria-hidden="true" /><T>Contact support</T>
      </Link></Button>
      <Button asChild><Link href={{ pathname: "/messages", query: { compose: "direct" } }} prefetch={false}>
        <MessageSquarePlus aria-hidden="true" /><T>New message</T>
      </Link></Button>
    </>} />

    {canAdmin && <nav aria-label={gt("Message views")} className="flex flex-wrap gap-2 border-b border-border pb-2">
      <Button asChild variant={view === "mine" ? "secondary" : "ghost"}><Link href="/messages" prefetch={false}
        aria-current={view === "mine" ? "page" : undefined}><T>My messages</T></Link></Button>
      <Button asChild variant={view === "support" ? "secondary" : "ghost"}><Link href="/messages?view=support" prefetch={false}
        aria-current={view === "support" ? "page" : undefined}><T>Support inbox</T></Link></Button>
      <Button asChild variant={view === "review" ? "secondary" : "ghost"}><Link href="/messages?view=review" prefetch={false}
        aria-current={view === "review" ? "page" : undefined}><T>Staff chats</T></Link></Button>
    </nav>}

    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(15rem,2fr)_minmax(0,3fr)]">
      <Panel aria-labelledby="message-conversations" className={detailOpen ? "hidden self-start lg:block" : "self-start"}>
        <h2 id="message-conversations" className="font-semibold"><T>Conversations</T></h2>
        {threads.length === 0 && <p className="mt-3 text-sm text-ink-muted"><T>No conversations yet.</T></p>}
        <ul aria-labelledby="message-conversations" className="mt-2 divide-y divide-border">
          {threads.map((thread) => <li key={thread.id}>
            <Button asChild variant={conversation?.thread.id === thread.id ? "secondary" : "ghost"}
              className="h-auto min-h-12 w-full justify-start px-2 py-2 text-start">
              <Link aria-current={conversation?.thread.id === thread.id ? "page" : undefined}
                href={{ pathname: "/messages", query: { ...viewQuery, thread: thread.id, page } }} prefetch={false}>
                <span className="min-w-0 space-y-1">
                  <span className="block wrap-anywhere">{threadTitle(thread)}</span>
                  <time className="block text-xs font-normal text-ink-muted" dateTime={thread.lastMessageAt.toISOString()}>
                    {date.format(thread.lastMessageAt)}
                  </time>
                </span>
              </Link>
            </Button>
          </li>)}
        </ul>
        {(page > 1 || moreThreads) && <div className="mt-3 flex flex-wrap gap-2">
          {page > 1 && <Button asChild variant="outline"><Link href={{ pathname: "/messages", query: { ...viewQuery, page: page - 1 } }} prefetch={false}><T>Newer conversations</T></Link></Button>}
          {moreThreads && <Button asChild variant="outline"><Link href={{ pathname: "/messages", query: { ...viewQuery, page: page + 1 } }} prefetch={false}><T>Older conversations</T></Link></Button>}
        </div>}
      </Panel>

      {detailOpen && <Panel aria-labelledby="message-thread-title" className="min-w-0 space-y-4 lg:col-start-2">
        <Button asChild variant="ghost" className="lg:hidden"><Link href={{ pathname: "/messages", query: viewQuery }} prefetch={false}><T>Back to conversations</T></Link></Button>
        <h2 id="message-thread-title" className="min-w-0 wrap-anywhere font-semibold">
          {conversation ? threadTitle(conversation.thread) : compose === "support" ? <T>Contact support</T> : <T>New message</T>}
        </h2>
        {conversation && <>
          {(history > 1 || conversation.moreMessages) && <div className="flex flex-wrap gap-2">
            {history > 1 && <Button asChild variant="outline"><Link prefetch={false}
              href={{ pathname: "/messages", query: { ...viewQuery, thread: conversation.thread.id, page, history: history - 1 } }}><T>Newer messages</T></Link></Button>}
            {conversation.moreMessages && <Button asChild variant="outline"><Link prefetch={false}
              href={{ pathname: "/messages", query: { ...viewQuery, thread: conversation.thread.id, page, history: history + 1 } }}><T>Older messages</T></Link></Button>}
          </div>}
          <ol className="space-y-3">
            {conversation.messages.map((message) => <li key={message.id}
              className={message.senderMemberId === membershipId ? "ms-auto max-w-[90%] space-y-1 rounded-lg border border-border bg-muted p-3" : "me-auto max-w-[90%] space-y-1 rounded-lg border border-border p-3"}>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                <bdi className="font-semibold">{nameFor(message.senderMemberId)}</bdi>
                <time className="text-ink-muted" dateTime={message.createdAt.toISOString()}>{date.format(message.createdAt)}</time>
              </div>
              <p dir="auto" className="whitespace-pre-wrap wrap-anywhere text-sm leading-6">{message.body}</p>
            </li>)}
          </ol>
          {conversation.canReply && view !== "review" && <MessageForm key={`${conversation.thread.id}-${sent ?? ""}`} requestId={requestId} mode="reply" threadId={conversation.thread.id} />}
        </>}
        {!conversation && compose === "support" && <MessageForm key="support" requestId={requestId} mode="support" />}
        {!conversation && compose === "direct" && (members.length <= 1
          ? <p className="text-sm text-ink-muted"><T>There are no other active staff members to message.</T></p>
          : <MessageForm key="direct" requestId={requestId} mode="direct"
            recipients={members.filter((member) => member.membershipId !== membershipId)
              .map((member) => ({ id: member.membershipId, label: nameFor(member.membershipId) }))} />)}
      </Panel>}
    </div>
  </div>;
}
