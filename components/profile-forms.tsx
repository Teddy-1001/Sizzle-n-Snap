"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/lib/actions/auth";

const input =
  "mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

function Feedback({ state }: { state: { ok?: boolean; error?: string; message?: string } }) {
  if (state.ok && state.message)
    return <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">{state.message}</p>;
  if (!state.ok && state.error)
    return <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>;
  return null;
}

export function ProfileForm({
  defaults,
}: {
  defaults: { name: string; username: string; bio: string; avatarUrl: string };
}) {
  const [state, action, pending] = useActionState(updateProfile, { ok: false } as {
    ok: boolean;
    error?: string;
    message?: string;
  });
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Full name
          <input name="name" required defaultValue={defaults.name} className={input} />
        </label>
        <label className="block text-sm font-medium">
          Username
          <input name="username" required defaultValue={defaults.username} className={input} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Short bio
        <textarea
          name="bio"
          rows={3}
          maxLength={280}
          defaultValue={defaults.bio}
          placeholder="Tell people a bit about yourself"
          className={input}
        />
      </label>
      <label className="block text-sm font-medium">
        Profile picture URL
        <input
          name="avatarUrl"
          type="url"
          defaultValue={defaults.avatarUrl}
          placeholder="https://…"
          className={input}
        />
      </label>
      <Feedback state={state} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, { ok: false } as {
    ok: boolean;
    error?: string;
    message?: string;
  });
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Current password
          <input name="currentPassword" type="password" required autoComplete="current-password" className={input} />
        </label>
        <label className="block text-sm font-medium">
          New password
          <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={input} />
        </label>
      </div>
      <Feedback state={state} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-60"
      >
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}
