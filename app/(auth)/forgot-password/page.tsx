import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Reset your password</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-600">
        Enter the email you registered with and we&apos;ll send a reset link.
      </p>
      <ForgotPasswordForm />
    </div>
  );
}
