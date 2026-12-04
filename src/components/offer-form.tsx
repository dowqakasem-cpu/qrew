"use client";

import { useActionState, useState } from "react";
import { sendOfferAction, type FormState } from "@/app/actions";
import { useKeepValues } from "./use-keep-values";

const FIELD = "h-11 w-full rounded-xl border border-line bg-pearl px-3 text-sm outline-none focus:border-maroon";

export function OfferForm({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<FormState, FormData>(sendOfferAction, {});
  const keepValues = useKeepValues(action);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="h-11 rounded-xl bg-maroon text-sm font-bold text-pearl">
        أرسل عرض سعر
      </button>
    );
  }
  return (
    <form action={action} onSubmit={keepValues} className="flex flex-col gap-2.5 rounded-xl bg-sand-bg p-3">
      <input type="hidden" name="requestId" value={requestId} />
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-xs font-semibold">السعر (ر.ق)
          <input name="price" type="number" inputMode="numeric" min={1} required className={FIELD} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold">التسليم (أيام)
          <input name="days" type="number" inputMode="numeric" min={1} required className={FIELD} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-xs font-semibold">ملاحظة للعميل (اختياري)
        <input name="note" maxLength={300} placeholder="مثال: يشمل المونتاج وتعديلين" className={FIELD} />
      </label>
      {state.error ? <p role="alert" className="text-[13px] font-semibold text-maroon">{state.error}</p> : null}
      <div className="flex gap-2">
        <button type="button" onClick={() => setOpen(false)} className="h-11 rounded-xl border border-line bg-white px-4 text-sm font-semibold">إلغاء</button>
        <button disabled={pending} className="h-11 flex-1 rounded-xl bg-maroon text-sm font-bold text-pearl disabled:opacity-60">{pending ? "جارٍ الإرسال…" : "إرسال العرض"}</button>
      </div>
    </form>
  );
}
