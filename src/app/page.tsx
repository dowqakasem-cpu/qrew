import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon, Logo } from "@/components/icons";
import { Nav } from "@/components/nav";
import { CATEGORY_ICON, ProviderRow } from "@/components/ui";
import { listCategories, listProviders } from "@/lib/data";
import { getSession } from "@/lib/session";

export default async function Home() {
  const session = await getSession();
  if (session.role === "vendor") redirect("/dashboard");
  const [categories, providers] = await Promise.all([listCategories(), listProviders()]);

  return (
    <>
      <div className="flex shrink-0 items-center justify-between px-4 pt-3.5">
        <Logo size={24} />
        <Link href="/account" aria-label="حسابي" className="flex size-11 items-center justify-center rounded-full bg-sand">
          <Icon name="user" />
        </Link>
      </div>
      <main className="flex flex-1 flex-col gap-5 px-4 pb-6 pt-4">
        <h1 className="text-[26px] font-bold leading-snug">عن ماذا تبحث اليوم؟</h1>
        <form action="/search" role="search" className="flex h-[50px] items-center gap-2.5 rounded-2xl border border-line bg-white px-3.5">
          <Icon name="search" size={20} className="text-stone" />
          <input name="q" aria-label="بحث" placeholder="مصور، معلق صوتي، كاميرا…" className="w-full bg-transparent text-sm outline-none placeholder:text-stone" />
        </form>

        <div className="grid grid-cols-3 gap-2.5">
          {categories.map((c) => (
            <Link key={c.slug} href={`/c/${c.slug}`} className="flex h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-white text-[13px] font-semibold">
              <Icon name={CATEGORY_ICON[c.slug]} size={24} className="text-maroon" />
              {c.name}
            </Link>
          ))}
        </div>

        <section className="flex flex-col gap-2.5 rounded-[18px] bg-maroon p-5 text-pearl">
          <h2 className="text-xl font-bold">عندك مشروع؟</h2>
          <p className="text-sm leading-7 text-sand-soft">اكتب طلبك مرة واحدة، واستلم عروض أسعار من عدة مزودين وقارن بينها.</p>
          <Link href="/request/new" className="flex h-[46px] items-center self-start rounded-xl bg-sand px-5 text-[15px] font-bold text-ink">اطلب عروض أسعار</Link>
        </section>

        <section className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[17px] font-bold">الأعلى تقييماً</h2>
            <Link href="/search" className="text-[13px] font-semibold text-maroon">عرض الكل</Link>
          </div>
          {providers.slice(0, 4).map((p) => <ProviderRow key={p.id} provider={p} />)}
        </section>
      </main>
      <Nav />
    </>
  );
}
