import Link from "next/link";
import { Icon, type IconName } from "./icons";
import { CATEGORY_MAP } from "@/lib/catalog";
import { num, qar } from "@/lib/format";
import type { CategorySlug, Provider } from "@/lib/types";

export function TopBar({ title, back, subtitle }: { title: string; back: string; subtitle?: string }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-pearl/95 px-4 backdrop-blur">
      <Link href={back} aria-label="رجوع" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white">
        <Icon name="back" size={20} />
      </Link>
      <div className="flex min-w-0 flex-col">
        <h1 className="truncate text-lg font-bold leading-snug">{title}</h1>
        {subtitle ? <span className="truncate text-xs text-stone">{subtitle}</span> : null}
      </div>
    </header>
  );
}

export const CATEGORY_ICON: Record<CategorySlug, IconName> = {
  photo: "photo", video: "video", design: "design", casting: "casting", voice: "voice", gear: "gear",
};

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold">
      <Icon name="star" size={14} className="fill-sand text-sand" />
      {value > 0 ? value.toFixed(1) : "جديد"}
      {count ? <span className="font-normal text-stone">({num(count)})</span> : null}
    </span>
  );
}

export function ProviderAvatar({ provider, size = 56 }: { provider: Provider; size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-xl" style={{ width: size, height: size, background: provider.tone }}>
      <Icon name={CATEGORY_ICON[provider.categories[0]]} size={Math.round(size * 0.42)} className="text-pearl" />
    </span>
  );
}

export function ProviderRow({ provider }: { provider: Provider }) {
  return (
    <Link href={`/p/${provider.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <ProviderAvatar provider={provider} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] font-bold">{provider.name}</span>
        <span className="truncate text-xs text-stone">{provider.tagline}</span>
      </div>
      <Rating value={provider.rating} />
    </Link>
  );
}

export function ProviderCard({ provider }: { provider: Provider }) {
  return (
    <Link href={`/p/${provider.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <div className="grid h-32 grid-cols-3 gap-0.5">
        {provider.portfolio.slice(0, 3).map((tone, i) => (
          <span key={i} className="flex items-center justify-center" style={{ background: tone }}>
            {i === 0 ? <Icon name={CATEGORY_ICON[provider.categories[0]]} className="text-sand" /> : null}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1.5 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-base font-bold">{provider.name}</span>
          <Rating value={provider.rating} count={provider.reviewsCount} />
        </div>
        <span className="text-[13px] text-ink-2">{provider.tagline}</span>
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-stone"><Icon name="pin" size={14} />{provider.city}</span>
          <span className="font-semibold text-maroon">يبدأ من {qar(provider.priceFrom)}</span>
        </div>
      </div>
    </Link>
  );
}

export function CategoryTags({ categories }: { categories: CategorySlug[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {categories.map((c) => (
        <span key={c} className="rounded-full bg-sand-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">{CATEGORY_MAP[c].name}</span>
      ))}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border-[1.5px] border-dashed border-stone-light px-4 py-8 text-center text-sm text-ink-2">{children}</div>;
}
