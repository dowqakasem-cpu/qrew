"use client";

import { useActionState, useState } from "react";
import { createProviderAction, type FormState } from "@/app/actions";
import { useKeepValues } from "./use-keep-values";
import { CATEGORIES, CITIES } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/types";
import { Icon } from "./icons";
import { CATEGORY_ICON } from "./ui";

const FIELD = "w-full rounded-2xl border border-line bg-white px-3.5 text-sm outline-none focus:border-maroon";
const CHIP = "flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-maroon";

export function OnboardingForm({ defaultName }: { defaultName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createProviderAction, {});
  const keepValues = useKeepValues(action);
  const [picked, setPicked] = useState<CategorySlug[]>([]);
  const subs = CATEGORIES.filter((c) => picked.includes(c.slug)).flatMap((c) => c.subs);

  return (
    <form action={action} onSubmit={keepValues} className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-5 px-4 pb-6 pt-4">
        <label className="flex flex-col gap-2">
          <span className="text-[15px] font-bold">اسم الشركة أو الاستوديو</span>
          <input name="name" required maxLength={80} defaultValue={defaultName} className={`${FIELD} h-12`} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[15px] font-bold">نبذة في سطر</span>
          <input name="tagline" maxLength={120} placeholder="مثال: تصوير منتجات وإعلانات بإضاءة استوديو" className={`${FIELD} h-12`} />
        </label>
        <fieldset className="flex flex-col">
          <legend className="mb-2.5 text-[15px] font-bold">ماذا تقدّم؟</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const on = picked.includes(c.slug);
              return (
                <label key={c.slug} className={`${CHIP} ${on ? "border-ink bg-ink text-pearl" : "border-line bg-white"}`}>
                  <input type="checkbox" name="categories" value={c.slug} checked={on} className="sr-only"
                    onChange={() => setPicked((p) => (on ? p.filter((x) => x !== c.slug) : [...p, c.slug]))} />
                  <Icon name={on ? "check" : CATEGORY_ICON[c.slug]} size={16} />
                  {c.name}
                </label>
              );
            })}
          </div>
        </fieldset>
        {subs.length ? (
          <fieldset className="flex flex-col">
            <legend className="mb-2.5 text-[15px] font-bold">تخصصاتك</legend>
            <div className="flex flex-wrap gap-2">
              {subs.map((s) => (
                <label key={s} className={`${CHIP} border-line bg-white has-[:checked]:border-sand has-[:checked]:bg-sand-soft`}>
                  <input type="checkbox" name="subs" value={s} className="sr-only" />{s}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-bold">المدينة</span>
            <select name="city" defaultValue="الدوحة" className={`${FIELD} h-12`}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-bold">الأسعار تبدأ من (ر.ق)</span>
            <input name="priceFrom" type="number" min={1} required inputMode="numeric" dir="ltr" className={`${FIELD} h-12 text-left`} />
          </label>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-[15px] font-bold">عن الشركة</span>
          <textarea name="about" rows={4} maxLength={1000} placeholder="خبرتكم، أبرز عملائكم، وما يميّزكم" className={`${FIELD} resize-none py-3 leading-7`} />
        </label>
      </div>
      <div className="sticky bottom-0 flex flex-col gap-2 border-t border-line bg-white px-4 pb-4 pt-3">
        {state.error ? <p role="alert" className="text-center text-[13px] font-semibold text-maroon">{state.error}</p> : (
          <p className="text-center text-xs text-stone">يمكنك إضافة الخدمات والأعمال لاحقاً</p>
        )}
        <button disabled={pending} className="h-[52px] rounded-2xl bg-maroon text-base font-bold text-pearl disabled:opacity-60">
          {pending ? "جارٍ الحفظ…" : "إنشاء ملفي"}
        </button>
      </div>
    </form>
  );
}
