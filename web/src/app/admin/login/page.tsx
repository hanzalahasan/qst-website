import type { Metadata } from "next";
import Image from "next/image";
import { signIn } from "../actions";
import { ActionForm, SubmitButton } from "../ui";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-sky/60 px-5 py-16">
      <div className="card w-full max-w-sm p-8">
        <Image src="/qst-logo.png" alt="QST Training Center" width={1100} height={617} className="h-14 w-auto" />
        <h1 className="mt-6 text-xl font-bold">Staff sign in</h1>
        <ActionForm action={signIn} className="mt-6 grid gap-4">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input id="email" name="email" type="email" required autoComplete="username" className="field" />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="field"
            />
          </div>
          <SubmitButton className="btn btn-ink w-full">Sign in</SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
