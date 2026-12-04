import { RequestForm } from "@/components/request-form";
import { TopBar } from "@/components/ui";
import { isCategorySlug } from "@/lib/catalog";
import { requireUser } from "@/lib/session";

export const metadata = { title: "طلب عرض سعر" };

export default async function NewRequestPage(props: PageProps<"/request/new">) {
  const sp = await props.searchParams;
  const cat = typeof sp.cat === "string" && isCategorySlug(sp.cat) ? sp.cat : undefined;
  await requireUser(cat ? `/request/new?cat=${cat}` : "/request/new");
  return (
    <>
      <TopBar title="طلب عرض سعر" subtitle="اكتب طلبك مرة واحدة ويصل للمزودين المناسبين" back="/" />
      <RequestForm initial={cat} />
    </>
  );
}
