import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { ProfileForm, ChangePasswordForm } from "@/components/profile-forms";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser("/profile");

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-2xl font-bold text-orange-700">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-sm text-zinc-500">
            @{user.username} · {user.email}
            {user.role === "admin" && (
              <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                admin
              </span>
            )}
          </p>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-orange-100 bg-white p-5">
        <h2 className="mb-4 font-semibold">Edit profile</h2>
        <ProfileForm
          defaults={{
            name: user.name,
            username: user.username,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
          }}
        />
      </section>

      <section className="mt-6 rounded-2xl border border-orange-100 bg-white p-5">
        <h2 className="mb-4 font-semibold">Change password</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
