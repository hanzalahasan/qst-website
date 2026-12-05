"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * useActionState for forms whose fields must survive a failed submit.
 * Passing the action straight to <form action> makes React reset every
 * uncontrolled field when the action finishes, even when it returned an
 * error. Submitting through onSubmit keeps what the person typed.
 */
export function useFormAction<S>(
  action: (prev: Awaited<S>, form: FormData) => S | Promise<S>,
  initial: Awaited<S>,
) {
  const [state, dispatch, pending] = useActionState(action, initial);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, onSubmit, pending, action: dispatch };
}
