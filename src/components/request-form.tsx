"use client";

import { useActionState, useState } from "react";
import { createRequestAction, type FormState } from "@/app/actions";
import { useKeepValues } from "./use-keep-values";
import { BUDGETS, CATEGORIES, CITIES } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/types";
import { Icon } from "./icons";
import { CATEGORY_ICON } from "./ui";

const FIELD = "w-full rounded-2xl border border-line bg-white px-3.5 text-sm outline-none focus:border-maroon";

export function RequestForm({ initial }: { initial?: CategorySlug }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createRequestAction, {});
  const keepValues = useKeepValues(action);
  const [picked, setPicked] = useState<CategorySlug[]>(initial ? [initial] : []);
  const n = picked.length;
  const sections = n === 1 ? "قسم واحد" : n === 2 ? "قسمين" : `${n} أقسام`;

  return (
    <form action={action} onSubmit={keepValues} className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-5 px-4 pb-6 pt-4">
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-[15px] font-bold">ما الخدمات التي تحتاجها؟</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const on = picked.includes(c.slug);
              return (
                <label key={c.slug} className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-maroon ${on ? "border-ink bg-ink text-pearl" : "border-line bg-white"}`}>
                  <input type="checkbox" name="categories" value={c.slug} checked={on} className="sr-only"
                    onChange={() => setPicked((p) => (on ? p.filter((x) => x !== c.slug) : [...p, c.slug]))} />
                  <Icon name={on ? "check" : CATEGORY_ICON[c.slug]} size={16} />
                  {c.name}
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="flex flex-col gap-2">
          <span className="text-[15px] font-bold">عنوان المشروع</span>
          <input name="title" required maxLength={80} placeholder="مثال: إعلان لمطعم مع تعليق صوتي" className={`${FIELD} h-12`} />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-[15px] font-bold">صف مشروعك</span>
          <textarea name="description" required rows={4} maxLength={1000}
            placeholder="مثال: إعلان مدته 30 ثانية لمطعم في الدوحة، بطابع دافئ، مع معلق صوتي خليجي"
            className={`${FIELD} resize-none py-3 leading-7`} />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-bold">موعد التنفيذ</span>
            <input type="date" name="date" className={`${FIELD} h-12`} />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-bold">المدينة</span>
            <select name="city" defaultValue="الدوحة" className={`${FIELD} h-12`}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>

        <fieldset className="flex flex-col">
          <legend className="mb-2.5 text-[15px] font-bold">الميزانية التقريبية</legend>
          <div className="grid grid-cols-2 gap-2">
            {BUDGETS.map((b) => (
              <label key={b.value} className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-[13px] font-semibold has-[:checked]:border-sand has-[:checked]:bg-sand-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-maroon">
                <input type="radio" name="budget" value={b.value} defaultChecked={b.value === "medium"} className="sr-only" />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="sticky bottom-0 flex flex-col gap-2 border-t border-line bg-white px-4 pb-4 pt-3">
        {state.error ? <p role="alert" className="text-center text-[13px] font-semibold text-maroon">{state.error}</p> : (
          <p className="text-center text-xs text-stone">{n ? `سيصل طلبك إلى المزودين المناسبين في ${sections}` : "اختر خدمة واحدة على الأقل"}</p>
        )}
        <button disabled={pending} className="h-[52px] rounded-2xl bg-maroon text-base font-bold text-pearl disabled:opacity-60">
          {pending ? "جارٍ الإرسال…" : "إرسال الطلب"}
        </button>
      </div>
    </form>
  );
}
