"use client";

import { startTransition, type FormEvent } from "react";

/**
 * React resets a form after its action runs, even when the server returns a validation error,
 * which wipes what the user typed. Submitting through onSubmit keeps the fields as they are.
 * The form keeps `action={action}` too, so it still works before JavaScript loads.
 */
export function useKeepValues(action: (formData: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => action(formData));
  };
}
