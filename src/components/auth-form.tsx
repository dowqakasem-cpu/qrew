"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, signUpAction, type FormState } from "@/app/actions";
import { useKeepValues } from "./use-keep-values";
import { Icon } from "./icons";

const FIELD = "h-12 w-full rounded-2xl border border-line bg-white px-3.5 text-sm outline-none focus:border-maroon";

export function AuthForm({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "signin" ? signInAction : signUpAction, {});
  const keepValues = useKeepValues(action);
  const q = next !== "/" ? `&next=${encodeURIComponent(next)}` : "";

  return (
    <form action={action} onSubmit={keepValues} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {mode === "signup" ? (
        <>
          <fieldset className="flex flex-col">
            <legend className="mb-2.5 text-[15px] font-bold">أنا</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: "customer", t: "عميل", s: "أبحث عن مزودين", i: "user" as const },
                { v: "vendor", t: "مزود خدمة", s: "أستقبل الطلبات", i: "photo" as const },
              ].map((o) => (
                <label key={o.v} className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-[1.5px] border-line bg-white p-3 text-center has-[:checked]:border-maroon has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-maroon">
                  <input type="radio" name="role" value={o.v} defaultChecked={o.v === "customer"} className="sr-only" />
                  <Icon name={o.i} className="text-maroon" />
                  <span className="text-sm font-bold">{o.t}</span>
                  <span className="text-[11px] text-stone">{o.s}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex flex-col gap-2">
            <span className="text-[15px] font-bold">الاسم</span>
            <input name="fullName" required maxLength={80} autoComplete="name" className={FIELD} />
          </label>
        </>
      ) : null}
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-bold">البريد الإلكتروني</span>
        <input name="email" type="email" required dir="ltr" autoComplete="email" className={`${FIELD} text-left`} />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-bold">كلمة المرور</span>
        <input name="password" type="password" required minLength={mode === "signup" ? 8 : undefined} dir="ltr"
          autoComplete={mode === "signup" ? "new-password" : "current-password"} className={`${FIELD} text-left`} />
      </label>
      {state.error ? <p role="alert" className="text-center text-[13px] font-semibold text-maroon">{state.error}</p> : null}
      {state.notice ? <p role="status" className="rounded-2xl bg-sand-soft p-3 text-center text-[13px] font-semibold">{state.notice}</p> : null}
      <button disabled={pending} className="h-[52px] rounded-2xl bg-maroon text-base font-bold text-pearl disabled:opacity-60">
        {pending ? "لحظة…" : mode === "signin" ? "تسجيل الدخول" : "إنشاء الحساب"}
      </button>
      <p className="text-center text-[13px] text-ink-2">
        {mode === "signin" ? "ليس لديك حساب؟ " : "لديك حساب؟ "}
        <Link href={`/login?mode=${mode === "signin" ? "signup" : "signin"}${q}`} replace className="font-bold text-maroon">
          {mode === "signin" ? "أنشئ حساباً" : "سجّل الدخول"}
        </Link>
      </p>
    </form>
  );
}
