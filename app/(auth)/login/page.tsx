import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-600">
        No account?{" "}
        <a href="/register" className="font-medium text-orange-700 hover:underline">
          Join Sizzle-n-Snap
        </a>
      </p>
      <LoginForm next={next} />
    </div>
  );
}
