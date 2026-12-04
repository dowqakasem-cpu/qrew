import Link from "next/link";
import { Logo } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo size={30} />
      <h1 className="text-xl font-bold">الصفحة غير موجودة</h1>
      <Link href="/" className="flex h-11 items-center rounded-xl bg-maroon px-5 text-sm font-bold text-pearl">العودة للرئيسية</Link>
    </main>
  );
}
