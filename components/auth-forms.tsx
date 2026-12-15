"use client";

import { useActionState } from "react";
import {
  login,
  register,
  requestPasswordReset,
  resetPassword,
} from "@/lib/actions/auth";

type State = { ok: boolean; error?: string; message?: string; devResetUrl?: string };

const initial: State = { ok: false };

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  placeholder,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
      />
    </label>
  );
}

function Submit({ label, pending }: { label: string; pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-full bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
    >
      {pending ? "Please wait…" : label}
    </button>
  );
}

function Feedback({ state }: { state: State }) {
  if (state.ok && state.message)
    return <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">{state.message}</p>;
  if (!state.ok && state.error)
    return <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>;
  return null;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <Feedback state={state} />
      <Submit label="Log in" pending={pending} />
      <a href="/forgot-password" className="block text-center text-sm text-orange-700 hover:underline">
        Forgot your password?
      </a>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form action={action} className="space-y-4">
      <Field label="Full name" name="name" autoComplete="name" placeholder="Jane Mwangi" />
      <Field label="Username" name="username" autoComplete="username" placeholder="jane_m" />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Password" name="password" type="password" autoComplete="new-password" />
      <Feedback state={state} />
      <Submit label="Create account" pending={pending} />
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  return (
    <form action={action} className="space-y-4">
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Feedback state={state} />
      {state.devResetUrl && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs break-all text-amber-800">
          Dev mode (no email provider configured):{" "}
          <a className="underline" href={state.devResetUrl}>
            {state.devResetUrl}
          </a>
        </p>
      )}
      <Submit label="Send reset link" pending={pending} />
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" />
      <Feedback state={state} />
      {state.ok && (
        <a href="/login" className="block text-center text-sm font-medium text-orange-700 hover:underline">
          Go to login
        </a>
      )}
      <Submit label="Reset password" pending={pending} />
    </form>
  );
}
