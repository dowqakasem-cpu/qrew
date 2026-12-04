"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

export function BottomNav({ role, providerId }: { role: "customer" | "vendor"; providerId: string | null }) {
  const pathname = usePathname();
  const items: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] =
    role === "vendor"
      ? [
          { href: "/dashboard", label: "الطلبات", icon: "list", match: (p) => p.startsWith("/dashboard") },
          { href: "/messages", label: "الرسائل", icon: "chat", match: (p) => p.startsWith("/messages") },
          { href: providerId ? `/p/${providerId}` : "/onboarding", label: "ملفي", icon: "photo", match: (p) => p.startsWith("/p/") || p.startsWith("/onboarding") },
          { href: "/account", label: "حسابي", icon: "user", match: (p) => p.startsWith("/account") },
        ]
      : [
          { href: "/", label: "الرئيسية", icon: "home", match: (p) => p === "/" || p.startsWith("/c/") || p.startsWith("/p/") || p.startsWith("/search") },
          { href: "/requests", label: "طلباتي", icon: "list", match: (p) => p.startsWith("/requests") },
          { href: "/messages", label: "الرسائل", icon: "chat", match: (p) => p.startsWith("/messages") },
          { href: "/account", label: "حسابي", icon: "user", match: (p) => p.startsWith("/account") },
        ];
  return (
    <nav className="sticky bottom-0 z-10 flex h-[68px] shrink-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      {items.map((it) => {
        const active = it.match(pathname);
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${active ? "font-bold text-maroon" : "font-medium text-stone"}`}>
            <Icon name={it.icon} />
            <span>{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
