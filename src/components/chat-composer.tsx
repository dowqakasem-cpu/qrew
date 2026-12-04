"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { sendMessageAction } from "@/app/actions";
import { Icon } from "./icons";

/** Message box. Also refreshes the thread every few seconds so replies show up without reloading. */
export function ChatComposer({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const t = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(t);
  }, [router]);

  useEffect(() => {
    window.scrollTo({ top: document.body.scrollHeight });
  }, []);

  return (
    <form ref={formRef}
      action={async (fd) => {
        await sendMessageAction(fd);
        formRef.current?.reset();
        requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
      }}
      className="sticky bottom-0 flex shrink-0 items-center gap-2 border-t border-line bg-white px-3 pb-3.5 pt-2.5">
      <input type="hidden" name="conversationId" value={conversationId} />
      <input name="text" required autoComplete="off" aria-label="اكتب رسالة" placeholder="اكتب رسالة…"
        className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-pearl px-3.5 text-sm outline-none focus:border-maroon" />
      <button aria-label="إرسال" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-maroon text-pearl">
        <Icon name="send" size={20} className="-scale-x-100" />
      </button>
    </form>
  );
}
