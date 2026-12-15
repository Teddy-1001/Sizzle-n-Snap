import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Join" };

export default function RegisterPage() {
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Become a member</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-600">
        Already have an account?{" "}
        <a href="/login" className="font-medium text-orange-700 hover:underline">
          Log in
        </a>
      </p>
      <RegisterForm />
    </div>
  );
}
