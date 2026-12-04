import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatComposer } from "@/components/chat-composer";
import { Icon } from "@/components/icons";
import { ProviderAvatar } from "@/components/ui";
import { getConversation } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata = { title: "محادثة" };

export default async function ChatPage(props: PageProps<"/messages/[id]">) {
  const { id } = await props.params;
  const session = await requireUser(`/messages/${id}`);
  const conv = await getConversation(session, id);
  if (!conv) notFound();
  const mine = session.role === "customer" ? "customer" : "provider";
  const time = new Intl.DateTimeFormat("ar-QA-u-nu-latn", { hour: "numeric", minute: "2-digit" });

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2.5 border-b border-line bg-pearl/95 px-4 backdrop-blur">
        <Link href="/messages" aria-label="رجوع" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white"><Icon name="back" size={20} /></Link>
        {session.role === "customer" ? (
          <Link href={`/p/${conv.provider.id}`} className="flex min-w-0 items-center gap-2.5">
            <ProviderAvatar provider={conv.provider} size={40} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-base font-bold">{conv.provider.name}</span>
              <span className="text-[11px] text-stone">يرد عادة خلال {conv.provider.responseHours} ساعة</span>
            </span>
          </Link>
        ) : (
          <span className="flex flex-col"><span className="text-base font-bold">عميل</span><span className="text-[11px] text-stone">{conv.request?.title ?? ""}</span></span>
        )}
      </header>
      <main className="flex flex-1 flex-col gap-2.5 px-4 py-4">
        {conv.request ? (
          <Link href={session.role === "customer" ? `/requests/${conv.request.id}` : "/dashboard"} className="self-center rounded-full bg-sand-bg px-3 py-1 text-[11px] text-ink-2">
            بخصوص طلب: {conv.request.title}
          </Link>
        ) : null}
        {conv.messages.map((m) => {
          const me = m.sender === mine;
          return (
            <div key={m.id} className={`flex max-w-[80%] flex-col gap-1 ${me ? "self-start" : "self-end"}`}>
              <p className={`whitespace-pre-wrap px-3.5 py-2.5 text-sm leading-7 ${me ? "rounded-[16px_16px_4px_16px] bg-maroon text-pearl" : "rounded-[16px_16px_16px_4px] border border-line bg-white"}`}>{m.text}</p>
              <span className={`text-[10px] text-stone ${me ? "self-start" : "self-end"}`}>{time.format(m.createdAt)}</span>
            </div>
          );
        })}
        {!conv.messages.length ? <p className="py-10 text-center text-sm text-stone">اكتب أول رسالة لبدء المحادثة.</p> : null}
      </main>
      <ChatComposer conversationId={conv.id} />
    </>
  );
}
