import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/icons";
import { TopBar } from "@/components/ui";
import { getSession } from "@/lib/session";

export const metadata = { title: "تسجيل الدخول" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : "/";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";
  const mode = sp.mode === "signup" ? "signup" : "signin";
  const session = await getSession();
  if (session.mode === "demo") redirect("/account");
  if (session.role !== "guest") redirect(next);

  return (
    <>
      <TopBar title={mode === "signin" ? "تسجيل الدخول" : "حساب جديد"} back="/" />
      <main className="flex flex-1 flex-col gap-6 px-4 pb-8 pt-6">
        <div className="flex flex-col items-center gap-2">
          <Logo size={34} />
          <p className="text-sm text-stone">{mode === "signin" ? "أهلاً بعودتك" : "فريقك كامل… في تطبيق واحد"}</p>
        </div>
        <AuthForm key={mode} mode={mode} next={next} />
      </main>
    </>
  );
}
