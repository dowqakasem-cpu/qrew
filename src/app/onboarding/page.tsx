import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding-form";
import { TopBar } from "@/components/ui";
import { requireUser } from "@/lib/session";

export const metadata = { title: "ملف المزود" };

export default async function OnboardingPage() {
  const session = await requireUser("/onboarding");
  if (session.role !== "vendor" || session.providerId) redirect(session.role === "vendor" ? "/dashboard" : "/account");
  return (
    <>
      <TopBar title="ملف المزود" subtitle="أكمل ملفك ليبدأ العملاء بإرسال الطلبات" back="/account" />
      <OnboardingForm defaultName={session.fullName} />
    </>
  );
}
