import Link from "next/link";
import { notFound } from "next/navigation";
import { acceptOfferAction, startChatAction } from "@/app/actions";
import { Icon } from "@/components/icons";
import { Nav } from "@/components/nav";
import { CategoryTags, Empty, ProviderAvatar, Rating, TopBar } from "@/components/ui";
import { BUDGET_LABEL } from "@/lib/catalog";
import { getRequest, listOffersForRequest } from "@/lib/data";
import { num, qar } from "@/lib/format";
import { requireUser } from "@/lib/session";

const SORTS = [
  { key: "price", label: "الأقل سعراً" },
  { key: "rating", label: "الأعلى تقييماً" },
  { key: "fast", label: "الأسرع تسليماً" },
] as const;

export const metadata = { title: "عروض الأسعار" };

export default async function RequestPage(props: PageProps<"/requests/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const session = await requireUser(`/requests/${id}`);
  const request = await getRequest(id);
  if (!request || request.customerId !== session.customerId) notFound();
  const sort = SORTS.find((s) => s.key === sp.sort)?.key ?? "price";
  const offers = (await listOffersForRequest(id)).sort((a, b) =>
    sort === "price" ? a.price - b.price : sort === "rating" ? b.provider.rating - a.provider.rating : a.days - b.days,
  );

  return (
    <>
      <TopBar title="عروض الأسعار" subtitle={request.title} back="/requests" />
      <main className="flex flex-1 flex-col gap-3.5 px-4 pb-6 pt-4">
        <section className="flex flex-col gap-2 rounded-2xl bg-ink p-3.5 text-pearl">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">{request.title}</h2>
            <span className="shrink-0 rounded-full bg-sand px-2.5 py-1 text-[11px] font-bold text-ink">
              {request.status === "accepted" ? "تم اختيار عرض" : `وصلتك ${num(offers.length)} عروض`}
            </span>
          </div>
          <p className="text-[13px] leading-6 text-stone-light">{request.description}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-light">
            <CategoryTags categories={request.categories} />
            <span>{request.city}</span><span>· الميزانية: {BUDGET_LABEL[request.budget]}</span>
          </div>
        </section>

        <div className="flex gap-2">
          {SORTS.map((s) => (
            <Link key={s.key} href={`/requests/${id}?sort=${s.key}`} replace scroll={false} aria-current={s.key === sort ? "true" : undefined}
              className={`flex h-[38px] items-center rounded-full border px-3.5 text-[13px] font-semibold ${s.key === sort ? "border-ink bg-ink text-pearl" : "border-line bg-white"}`}>
              {s.label}
            </Link>
          ))}
        </div>

        {offers.length ? offers.map((o) => {
          const accepted = request.acceptedOfferId === o.id;
          const locked = request.status === "accepted" && !accepted;
          return (
            <article key={o.id} className={`flex flex-col gap-3 rounded-2xl border-[1.5px] bg-white p-3.5 ${accepted ? "border-maroon" : "border-line"}`}>
              <div className="flex items-center gap-2.5">
                <Link href={`/p/${o.provider.id}`}><ProviderAvatar provider={o.provider} size={46} /></Link>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Link href={`/p/${o.provider.id}`} className="truncate text-[15px] font-bold">{o.provider.name}</Link>
                  <Rating value={o.provider.rating} count={o.provider.reviewsCount} />
                </div>
                <span className="text-lg font-bold text-maroon">{qar(o.price)}</span>
              </div>
              <div className="flex flex-wrap gap-3.5 text-xs text-ink-2">
                <span className="inline-flex items-center gap-1"><Icon name="clock" size={14} />التسليم خلال {num(o.days)} أيام</span>
                {o.note ? <span>{o.note}</span> : null}
              </div>
              <div className="flex gap-2">
                <form action={startChatAction}>
                  <input type="hidden" name="providerId" value={o.provider.id} />
                  <input type="hidden" name="requestId" value={request.id} />
                  <button className="flex h-11 items-center gap-1.5 rounded-xl border border-line px-4 text-sm font-semibold"><Icon name="chat" size={18} />محادثة</button>
                </form>
                <form action={acceptOfferAction} className="flex flex-1">
                  <input type="hidden" name="offerId" value={o.id} />
                  <input type="hidden" name="requestId" value={request.id} />
                  <button disabled={locked} className={`h-11 flex-1 rounded-xl text-sm font-bold disabled:opacity-40 ${accepted ? "bg-sand text-ink" : "bg-maroon text-pearl"}`}>
                    {accepted ? "✓ تم القبول · إلغاء" : "قبول العرض"}
                  </button>
                </form>
              </div>
            </article>
          );
        }) : <Empty>لم تصل عروض بعد. سنخبرك عندما يرد المزودون.</Empty>}
      </main>
      <Nav />
    </>
  );
}
