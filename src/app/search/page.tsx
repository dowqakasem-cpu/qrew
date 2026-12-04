import { Icon } from "@/components/icons";
import { Nav } from "@/components/nav";
import { Empty, ProviderCard, TopBar } from "@/components/ui";
import { listProviders } from "@/lib/data";
import { num } from "@/lib/format";

export const metadata = { title: "بحث" };

export default async function SearchPage(props: PageProps<"/search">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const providers = await listProviders({ q });
  return (
    <>
      <TopBar title={q ? `نتائج «${q}»` : "كل المزودين"} back="/" />
      <main className="flex flex-1 flex-col gap-3.5 px-4 pb-6 pt-4">
        <form role="search" className="flex h-12 items-center gap-2.5 rounded-2xl border border-line bg-white px-3.5">
          <Icon name="search" size={20} className="text-stone" />
          <input name="q" defaultValue={q} aria-label="بحث" placeholder="ابحث باسم أو خدمة أو مدينة" className="w-full bg-transparent text-sm outline-none placeholder:text-stone" />
        </form>
        <span className="text-[13px] text-stone">{num(providers.length)} نتيجة</span>
        {providers.length ? providers.map((p) => <ProviderCard key={p.id} provider={p} />) : <Empty>لم نجد نتائج. جرّب كلمة أخرى أو اطلب عروض أسعار مباشرة.</Empty>}
      </main>
      <Nav />
    </>
  );
}
