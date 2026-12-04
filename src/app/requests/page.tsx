import Link from "next/link";
import { Icon } from "@/components/icons";
import { Nav } from "@/components/nav";
import { CategoryTags, Empty } from "@/components/ui";
import { listCustomerRequests } from "@/lib/data";
import { ago, num } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata = { title: "طلباتي" };

export default async function RequestsPage() {
  const session = await requireUser("/requests");
  const requests = await listCustomerRequests(session.customerId);
  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
        <h1 className="text-lg font-bold">طلباتي</h1>
        <Link href="/request/new" className="flex h-10 items-center gap-1 rounded-xl bg-maroon px-3 text-[13px] font-bold text-pearl">
          <Icon name="plus" size={18} />طلب جديد
        </Link>
      </header>
      <main className="flex flex-1 flex-col gap-3 px-4 pb-6 pt-4">
        {requests.length ? requests.map((r) => (
          <Link key={r.id} href={`/requests/${r.id}`} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[15px] font-bold">{r.title}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${r.status === "accepted" ? "bg-ink text-sand" : "bg-sand text-ink"}`}>
                {r.status === "accepted" ? "تم اختيار عرض" : `${num(r.offersCount)} عروض`}
              </span>
            </div>
            <CategoryTags categories={r.categories} />
            <span className="text-xs text-stone">{r.city} · {ago(r.createdAt)}</span>
          </Link>
        )) : <Empty>لم ترسل أي طلب بعد. اضغط «طلب جديد» واستلم عروض أسعار من المزودين.</Empty>}
      </main>
      <Nav />
    </>
  );
}
