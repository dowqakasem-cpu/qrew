import Link from "next/link";
import { notFound } from "next/navigation";
import { startChatAction } from "@/app/actions";
import { Icon } from "@/components/icons";
import { Nav } from "@/components/nav";
import { CategoryTags, Empty, ProviderAvatar, Rating } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { num, qar } from "@/lib/format";
import { getSession } from "@/lib/session";

const TABS = [
  { key: "works", label: "الأعمال" },
  { key: "services", label: "الخدمات والأسعار" },
  { key: "reviews", label: "التقييمات" },
] as const;

export async function generateMetadata(props: PageProps<"/p/[id]">) {
  const p = await getProvider((await props.params).id);
  return { title: p?.name ?? "مزود" };
}

export default async function ProviderPage(props: PageProps<"/p/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const [provider, session] = await Promise.all([getProvider(id), getSession()]);
  if (!provider) notFound();
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "works";
  const own = session.role === "vendor" && session.providerId === provider.id;
  const back = own ? "/dashboard" : `/c/${provider.categories[0]}`;

  return (
    <>
      <div className="relative flex h-32 shrink-0 items-center justify-center bg-ink">
        <Icon name="photo" size={40} strokeWidth={1.5} className="text-ink-3" />
        <Link href={back} aria-label="رجوع" className="absolute right-4 top-3.5 flex size-11 items-center justify-center rounded-xl bg-pearl">
          <Icon name="back" size={20} />
        </Link>
      </div>
      <main className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        <div className="flex items-center gap-3.5">
          <ProviderAvatar provider={provider} size={72} />
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="flex flex-wrap items-center gap-1.5 text-lg font-bold">
              {provider.name}
              {provider.verified ? (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-sand-bg px-2 py-0.5 text-[11px] font-semibold">
                  <Icon name="check" size={12} strokeWidth={3} className="text-maroon" />موثّق
                </span>
              ) : null}
            </h1>
            <span className="inline-flex items-center gap-1 text-xs text-stone"><Icon name="pin" size={14} />{provider.city}</span>
            <CategoryTags categories={provider.categories} />
          </div>
        </div>
        <p className="text-sm leading-7 text-ink-2">{provider.about}</p>

        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat value={<Rating value={provider.rating} />} label={`${num(provider.reviewsCount)} تقييم`} />
          <Stat value={num(provider.completed)} label="مشروع منجز" />
          <Stat value={`${num(provider.responseHours)} س`} label="متوسط الرد" />
        </div>

        <div role="tablist" className="flex rounded-xl bg-sand-bg p-1">
          {TABS.map((t) => (
            <Link key={t.key} role="tab" aria-selected={t.key === tab} href={`/p/${provider.id}?tab=${t.key}`} scroll={false} replace
              className={`flex h-10 flex-1 items-center justify-center rounded-[9px] text-[13px] font-bold ${t.key === tab ? "bg-white text-maroon" : "text-ink-2"}`}>
              {t.label}
            </Link>
          ))}
        </div>

        {tab === "works" ? (
          <div className="grid grid-cols-3 gap-1.5">
            {provider.portfolio.map((tone, i) => <span key={i} className="aspect-square rounded-[10px]" style={{ background: tone }} />)}
          </div>
        ) : null}

        {tab === "services" ? (
          <div className="flex flex-col gap-2">
            {provider.services.map((s) => (
              <div key={s.name} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">{s.name}</span>
                  <span className="text-xs text-stone">{s.description}</span>
                </div>
                <span className="shrink-0 text-[13px] font-bold text-maroon">{qar(s.price)}</span>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "reviews" ? (
          provider.reviews.length ? (
            <div className="flex flex-col gap-2">
              {provider.reviews.map((r, i) => (
                <div key={i} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex justify-between">
                    <span className="text-sm font-bold">{r.author}</span>
                    <span className="flex gap-0.5" aria-label={`${r.rating} من 5`}>
                      {Array.from({ length: 5 }, (_, k) => (
                        <Icon key={k} name="star" size={14} className={k < r.rating ? "fill-sand text-sand" : "text-stone-light"} />
                      ))}
                    </span>
                  </div>
                  <p className="text-[13px] leading-6 text-ink-2">{r.text}</p>
                  <span className="text-[11px] text-stone">{r.service}</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty>لا توجد تقييمات بعد.</Empty>
          )
        ) : null}
      </main>

      {own ? (
        <Nav />
      ) : (
        <div className="sticky bottom-0 flex shrink-0 gap-2.5 border-t border-line bg-white px-4 pb-4 pt-3">
          <form action={startChatAction}>
            <input type="hidden" name="providerId" value={provider.id} />
            <button className="flex h-[50px] items-center gap-1.5 rounded-2xl border-[1.5px] border-ink px-4 text-[15px] font-bold">
              <Icon name="chat" size={20} />محادثة
            </button>
          </form>
          <Link href={`/request/new?cat=${provider.categories[0]}`} className="flex h-[50px] flex-1 items-center justify-center rounded-2xl bg-maroon text-[15px] font-bold text-pearl">
            اطلب عرض سعر
          </Link>
        </div>
      )}
    </>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-xl border border-line bg-white px-1 py-2.5">
      <span className="text-[15px] font-bold">{value}</span>
      <span className="text-[11px] text-stone">{label}</span>
    </div>
  );
}
