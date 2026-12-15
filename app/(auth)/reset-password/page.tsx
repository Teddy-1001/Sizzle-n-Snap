import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="mb-8 text-2xl font-bold">Choose a new password</h1>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          This reset link is missing its token. Request a new one from the{" "}
          <a href="/forgot-password" className="underline">forgot password</a> page.
        </p>
      )}
    </div>
  );
}
