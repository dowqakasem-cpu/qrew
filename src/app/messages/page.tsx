import Link from "next/link";
import { Nav } from "@/components/nav";
import { Empty, ProviderAvatar } from "@/components/ui";
import { listConversations } from "@/lib/data";
import { ago } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata = { title: "الرسائل" };

export default async function MessagesPage() {
  const session = await requireUser("/messages");
  const convs = await listConversations(session);
  return (
    <>
      <header className="flex h-16 shrink-0 items-center border-b border-line px-4"><h1 className="text-lg font-bold">الرسائل</h1></header>
      <main className="flex flex-1 flex-col gap-2 px-4 pb-6 pt-4">
        {convs.length ? convs.map((c) => (
          <Link key={c.id} href={`/messages/${c.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            {session.role === "customer" ? <ProviderAvatar provider={c.provider} size={48} /> : (
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sand text-lg font-bold">ع</span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[15px] font-bold">{session.role === "customer" ? c.provider.name : "عميل"}</span>
                {c.last ? <span className="shrink-0 text-[11px] text-stone">{ago(c.last.createdAt)}</span> : null}
              </div>
              <span className="truncate text-[13px] text-stone">{c.last?.text ?? "ابدأ المحادثة"}</span>
            </div>
          </Link>
        )) : <Empty>لا توجد محادثات بعد.</Empty>}
      </main>
      <Nav />
    </>
  );
}
