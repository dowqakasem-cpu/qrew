import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/nav";
import { Empty, ProviderCard, TopBar } from "@/components/ui";
import { CATEGORY_MAP, isCategorySlug } from "@/lib/catalog";
import { listProviders } from "@/lib/data";
import { num } from "@/lib/format";

export async function generateMetadata(props: PageProps<"/c/[slug]">) {
  const { slug } = await props.params;
  return { title: isCategorySlug(slug) ? CATEGORY_MAP[slug].name : "قسم" };
}

export default async function CategoryPage(props: PageProps<"/c/[slug]">) {
  const { slug } = await props.params;
  const sp = await props.searchParams;
  if (!isCategorySlug(slug)) notFound();
  const category = CATEGORY_MAP[slug];
  const sub = typeof sp.sub === "string" && category.subs.includes(sp.sub) ? sp.sub : undefined;
  const providers = await listProviders({ category: slug, sub });
  const chips = [{ label: "الكل", value: undefined as string | undefined }, ...category.subs.map((s) => ({ label: s, value: s }))];

  return (
    <>
      <TopBar title={category.name} subtitle={category.description} back="/" />
      <main className="flex flex-1 flex-col gap-3.5 px-4 pb-6 pt-4">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {chips.map((c) => {
            const active = c.value === sub;
            return (
              <Link key={c.label} href={c.value ? `/c/${slug}?sub=${encodeURIComponent(c.value)}` : `/c/${slug}`} scroll={false}
                aria-current={active ? "true" : undefined}
                className={`flex h-[38px] shrink-0 items-center rounded-full border px-4 text-[13px] font-semibold ${active ? "border-ink bg-ink text-pearl" : "border-line bg-white"}`}>
                {c.label}
              </Link>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[13px] text-stone">
          <span>{num(providers.length)} مزود</span>
          <span className="font-semibold text-ink">ترتيب: الأعلى تقييماً</span>
        </div>
        {providers.length ? providers.map((p) => <ProviderCard key={p.id} provider={p} />) : <Empty>لا يوجد مزودون في هذا التصنيف بعد.</Empty>}
      </main>
      <Nav />
    </>
  );
}
