import Link from "next/link";
import { redirect } from "next/navigation";
import { startVendorChatAction, withdrawOfferAction } from "@/app/actions";
import { Icon, Logo } from "@/components/icons";
import { Nav } from "@/components/nav";
import { OfferForm } from "@/components/offer-form";
import { CategoryTags, Empty } from "@/components/ui";
import { BUDGET_LABEL } from "@/lib/catalog";
import { getProvider, listOpenRequestsForProvider, listProviderOffers } from "@/lib/data";
import { ago, num, qar } from "@/lib/format";
import { getSession } from "@/lib/session";

export const metadata = { title: "لوحة المزود" };

export default async function Dashboard(props: PageProps<"/dashboard">) {
  const session = await getSession();
  if (session.role !== "vendor") redirect("/account");
  const sp = await props.searchParams;
  const tab = sp.tab === "sent" ? "sent" : "new";
  const [provider, open, sent] = await Promise.all([
    getProvider(session.providerId),
    listOpenRequestsForProvider(session.providerId),
    listProviderOffers(session.providerId),
  ]);
  if (!provider) redirect("/account");
  const accepted = sent.filter((o) => o.request.acceptedOfferId === o.id);

  return (
    <>
      <div className="flex shrink-0 items-center justify-between px-4 pt-3.5">
        <span className="flex items-center gap-1.5"><Logo size={24} /><span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-sand" dir="ltr">Pro</span></span>
        <Link href={`/p/${provider.id}`} className="flex h-11 items-center rounded-xl border border-line bg-white px-3 text-xs font-semibold">ملفي العام</Link>
      </div>
      <main className="flex flex-1 flex-col gap-3.5 px-4 pb-6 pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] text-stone">لوحة المزود</span>
          <h1 className="text-2xl font-bold">مرحباً، {provider.name}</h1>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Tile value={num(open.length)} label="طلبات جديدة" className="bg-maroon text-pearl" sub="text-sand-soft" />
          <Tile value={num(sent.length)} label="عروض أرسلتها" className="bg-ink text-pearl" sub="text-stone-light" />
          <Tile value={num(accepted.length)} label="عروض مقبولة" className="border border-line bg-white" sub="text-stone" />
        </div>
        <div role="tablist" className="flex rounded-xl bg-sand-bg p-1">
          {[["new", "طلبات جديدة"], ["sent", "عروضي المرسلة"]].map(([k, l]) => (
            <Link key={k} role="tab" aria-selected={tab === k} href={`/dashboard?tab=${k}`} replace scroll={false}
              className={`flex h-10 flex-1 items-center justify-center rounded-[9px] text-[13px] font-bold ${tab === k ? "bg-white text-maroon" : "text-ink-2"}`}>{l}</Link>
          ))}
        </div>

        {tab === "new" ? (open.length ? open.map((r) => (
          <article key={r.id} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3.5">
            <div className="flex items-center justify-between gap-2"><CategoryTags categories={r.categories} /><span className="shrink-0 text-[11px] text-stone">{ago(r.createdAt)}</span></div>
            <h2 className="text-[15px] font-bold leading-6">{r.title}</h2>
            <p className="text-[13px] leading-6 text-ink-2">{r.description}</p>
            <div className="flex flex-wrap gap-3 text-xs text-ink-2">
              <span className="inline-flex items-center gap-1"><Icon name="pin" size={14} />{r.city}</span>
              {r.date ? <span className="inline-flex items-center gap-1"><Icon name="cal" size={14} />{r.date}</span> : null}
              <span>الميزانية: {BUDGET_LABEL[r.budget]}</span>
            </div>
            <OfferForm requestId={r.id} />
            <form action={startVendorChatAction}>
              <input type="hidden" name="requestId" value={r.id} />
              <button className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold text-ink-2"><Icon name="chat" size={16} />اسأل العميل قبل إرسال العرض</button>
            </form>
          </article>
        )) : <Empty>لا توجد طلبات جديدة في أقسامك الآن.</Empty>) : null}

        {tab === "sent" ? (sent.length ? sent.map((o) => {
          const isAccepted = o.request.acceptedOfferId === o.id;
          return (
            <article key={o.id} className={`flex flex-col gap-2 rounded-2xl border-[1.5px] bg-white p-3.5 ${isAccepted ? "border-maroon" : "border-line"}`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold">{o.request.title}</h2>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${isAccepted ? "bg-maroon text-pearl" : o.request.status === "accepted" ? "bg-sand-bg text-stone" : "bg-sand-soft text-ink"}`}>
                  {isAccepted ? "✓ قبل العميل عرضك" : o.request.status === "accepted" ? "اختار العميل عرضاً آخر" : "بانتظار رد العميل"}
                </span>
              </div>
              <div className="flex gap-3 text-[13px] text-ink-2"><span className="font-bold text-maroon">{qar(o.price)}</span><span>· {num(o.days)} أيام</span>{o.note ? <span>· {o.note}</span> : null}</div>
              <div className="flex gap-2">
                <form action={startVendorChatAction} className="flex-1">
                  <input type="hidden" name="requestId" value={o.request.id} />
                  <button className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-line text-[13px] font-semibold"><Icon name="chat" size={16} />محادثة العميل</button>
                </form>
                {!isAccepted ? (
                  <form action={withdrawOfferAction}>
                    <input type="hidden" name="offerId" value={o.id} />
                    <button className="h-10 rounded-xl px-3 text-[13px] font-semibold text-maroon">سحب العرض</button>
                  </form>
                ) : null}
              </div>
            </article>
          );
        }) : <Empty>لم ترسل أي عرض بعد. اختر طلباً من «طلبات جديدة».</Empty>) : null}
      </main>
      <Nav />
    </>
  );
}

function Tile({ value, label, className, sub }: { value: string; label: string; className: string; sub: string }) {
  return (
    <div className={`flex flex-col gap-0.5 rounded-2xl p-3 ${className}`}>
      <span className="text-[22px] font-bold">{value}</span>
      <span className={`text-[11px] ${sub}`}>{label}</span>
    </div>
  );
}
