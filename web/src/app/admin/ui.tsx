"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { useFormAction } from "@/components/use-form-action";
import type { FormState } from "./actions";

/** True while the surrounding ActionForm is saving. */
export const PendingContext = createContext(false);

function usePending() {
  const inActionForm = useContext(PendingContext);
  const { pending } = useFormStatus();
  return inActionForm || pending;
}

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

/** A form bound to a Server Action that shows "Saved" or the error it returns. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSave = false,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  /** Clear the fields after a successful save (for "add new" forms). */
  resetOnSave?: boolean;
}) {
  const { state, onSubmit, pending, action: formAction } = useFormAction(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.saved && resetOnSave) formRef.current?.reset();
  }, [state, resetOnSave]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className={className}>
      <PendingContext value={pending}>{children}</PendingContext>
      <div aria-live="polite" className="min-h-5 text-sm">
        {state.error && <p className="text-crimson">{state.error}</p>}
        {state.saved && !state.error && <p className="text-whatsapp">Saved.</p>}
      </div>
    </form>
  );
}

export function SubmitButton({
  children,
  className = "btn btn-ink",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pending = usePending();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Saving…" : children}
    </button>
  );
}

/** Delete button that asks for a second click instead of deleting straight away. */
export function ConfirmSubmit({ label = "Delete" }: { label?: string }) {
  const [armed, setArmed] = useState(false);
  const pending = usePending();

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="text-sm font-medium text-crimson hover:underline"
      >
        {label}
      </button>
    );
  }
  return (
    <span className="flex items-center gap-3 text-sm">
      <button type="submit" disabled={pending} className="font-semibold text-crimson underline">
        {pending ? "Deleting…" : "Yes, delete permanently"}
      </button>
      <button type="button" onClick={() => setArmed(false)} className="text-ink-soft">
        Cancel
      </button>
    </span>
  );
}
