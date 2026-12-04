import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Cairo, Google_Sans_Flex } from "next/font/google";
import { isLive } from "@/lib/supabase/env";
import "./globals.css";

const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600", "700"] });
const googleSans = Google_Sans_Flex({ variable: "--font-google-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Qrew كرو — فريقك كامل في تطبيق واحد", template: "%s · Qrew" },
  description: "منصة تجمع شركات التصوير والتصميم والكاستينج والفويس أوفر وتأجير المعدات في قطر.",
  applicationName: "Qrew",
  appleWebApp: { capable: true, title: "Qrew", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#8A1538", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${googleSans.variable} antialiased`}>
      <body>
        <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-pearl shadow-[0_0_40px_rgba(20,17,15,0.08)]">
          {isLive() ? null : (
            <div className="bg-ink px-4 py-1.5 text-center text-[11px] text-sand-soft">
              نسخة تجريبية ببيانات للعرض فقط ·{" "}
              <Link href="/account" className="font-bold text-sand underline underline-offset-2">بدّل بين العميل والمزود</Link>
            </div>
          )}
          {children}
        </div>
      </body>
    </html>
  );
}
