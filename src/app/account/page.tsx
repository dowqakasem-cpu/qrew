import Link from "next/link";
import { setRole, signOutAction } from "@/app/actions";
import { Icon, Logo } from "@/components/icons";
import { Nav } from "@/components/nav";
import { getSession } from "@/lib/session";

export const metadata = { title: "حسابي" };

export default async function AccountPage() {
  const session = await getSession();
  if (session.mode === "live") return <LiveAccount />;
  const options = [
    { role: "customer", title: "عميل", text: "ابحث عن المزودين، اطلب عروض أسعار، وقارن بينها.", icon: "user" as const },
    { role: "vendor", title: "مزود خدمة", text: "استقبل الطلبات المناسبة لك وأرسل عروضك (حساب تجريبي: استوديو الضوء).", icon: "photo" as const },
  ];
  return (
    <>
      <header className="flex h-16 shrink-0 items-center border-b border-line px-4"><h1 className="text-lg font-bold">حسابي</h1></header>
      <main className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-5">
        <div className="flex flex-col items-center gap-2 py-3"><Logo size={34} /><p className="text-sm text-stone">فريقك كامل… في تطبيق واحد</p></div>
        <section className="flex flex-col gap-2.5">
          <h2 className="text-[15px] font-bold">جرّب التطبيق بصفتك</h2>
          {options.map((o) => {
            const active = session.role === o.role;
            return (
              <form key={o.role} action={setRole}>
                <input type="hidden" name="role" value={o.role} />
                <button aria-pressed={active} className={`flex w-full items-center gap-3 rounded-2xl border-[1.5px] bg-white p-3.5 text-start ${active ? "border-maroon" : "border-line"}`}>
                  <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${active ? "bg-maroon text-pearl" : "bg-sand-bg"}`}><Icon name={o.icon} /></span>
                  <span className="flex flex-1 flex-col gap-0.5"><span className="text-[15px] font-bold">{o.title}</span><span className="text-xs leading-5 text-stone">{o.text}</span></span>
                  {active ? <Icon name="check" className="text-maroon" strokeWidth={3} /> : null}
                </button>
              </form>
            );
          })}
        </section>
        <p className="rounded-2xl bg-sand-bg p-3.5 text-xs leading-6 text-ink-2">
          هذه نسخة تجريبية: البيانات للعرض فقط وتُحفظ مؤقتاً. تسجيل الدخول الحقيقي وحفظ البيانات يأتيان بعد ربط التطبيق بقاعدة البيانات.
        </p>
      </main>
      <Nav />
    </>
  );
}

async function LiveAccount() {
  const session = await getSession();
  const signedIn = session.role !== "guest";
  return (
    <>
      <header className="flex h-16 shrink-0 items-center border-b border-line px-4"><h1 className="text-lg font-bold">حسابي</h1></header>
      <main className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-5">
        <div className="flex flex-col items-center gap-2 py-3"><Logo size={34} /><p className="text-sm text-stone">فريقك كامل… في تطبيق واحد</p></div>
        {signedIn ? (
          <>
            <section className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-maroon text-pearl"><Icon name={session.role === "vendor" ? "photo" : "user"} /></span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[15px] font-bold">{session.fullName || "بدون اسم"}</span>
                <span className="truncate text-xs text-stone" dir="ltr">{session.email}</span>
              </span>
              <span className="shrink-0 rounded-full bg-sand-bg px-2.5 py-1 text-[11px] font-bold">{session.role === "vendor" ? "مزود خدمة" : "عميل"}</span>
            </section>
            {session.role === "vendor" ? (
              <Link href={session.providerId ? "/dashboard" : "/onboarding"} className="flex h-12 items-center justify-center rounded-2xl bg-ink text-sm font-bold text-pearl">
                {session.providerId ? "لوحة المزود" : "أكمل ملف المزود"}
              </Link>
            ) : null}
            <form action={signOutAction}>
              <button className="h-12 w-full rounded-2xl border border-line bg-white text-sm font-bold text-maroon">تسجيل الخروج</button>
            </form>
          </>
        ) : (
          <section className="flex flex-col gap-2.5">
            <p className="text-center text-sm text-ink-2">سجّل الدخول لتطلب عروض الأسعار وتراسل المزودين.</p>
            <Link href="/login?next=/account" className="flex h-12 items-center justify-center rounded-2xl bg-maroon text-sm font-bold text-pearl">تسجيل الدخول</Link>
            <Link href="/login?mode=signup&next=/account" className="flex h-12 items-center justify-center rounded-2xl border border-line bg-white text-sm font-bold">إنشاء حساب</Link>
          </section>
        )}
      </main>
      <Nav />
    </>
  );
}
