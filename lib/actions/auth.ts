"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes, createHash } from "crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import PasswordReset from "@/lib/models/PasswordReset";
import { createSessionCookie, destroySessionCookie, getSession } from "@/lib/auth/session";
import { requireUser } from "@/lib/auth/dal";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  profileSchema,
  type ActionResult,
} from "@/lib/validation";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function register(_prev: unknown, formData: FormData): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details" };
  }
  const { name, username, email, password } = parsed.data;

  await connectDB();
  const existing = await User.findOne({ $or: [{ email }, { username }] }).lean();
  if (existing) {
    return {
      ok: false,
      error: existing.email === email ? "Email already registered" : "Username already taken",
    };
  }

  const user = await User.create({
    name,
    username,
    email,
    passwordHash: await bcrypt.hash(password, 12),
  });

  await createSessionCookie({
    sub: user._id.toString(),
    username: user.username,
    name: user.name,
    role: user.role,
  });
  redirect("/dashboard");
}

export async function login(_prev: unknown, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details" };
  }
  const { email, password } = parsed.data;

  await connectDB();
  const user = await User.findOne({ email }).select("+passwordHash");
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) return { ok: false, error: "Invalid email or password" };

  await createSessionCookie({
    sub: user._id.toString(),
    username: user.username,
    name: user.name,
    role: user.role,
  });

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function logout() {
  await destroySessionCookie();
  redirect("/login");
}

export async function requestPasswordReset(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult & { devResetUrl?: string }> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Enter a valid email" };

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email }).lean();

  // Always report success so registered emails cannot be enumerated.
  if (!user) return { ok: true, message: "If that email is registered, a reset link is on its way." };

  const token = randomBytes(32).toString("hex");
  await PasswordReset.create({
    userId: user._id,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  if (process.env.EMAIL_PROVIDER === "resend" && process.env.RESEND_API_KEY) {
    // Wired when credentials are provided — see lib/email.ts
    const { sendPasswordResetEmail } = await import("@/lib/email");
    await sendPasswordResetEmail(user.email, resetUrl);
    return { ok: true, message: "If that email is registered, a reset link is on its way." };
  }

  console.log(`[dev] Password reset link for ${user.email}: ${resetUrl}`);
  if (process.env.NODE_ENV !== "production") {
    return {
      ok: true,
      message: "If that email is registered, a reset link is on its way.",
      devResetUrl: resetUrl,
    };
  }
  return { ok: true, message: "If that email is registered, a reset link is on its way." };
}

export async function resetPassword(_prev: unknown, formData: FormData): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await connectDB();
  const record = await PasswordReset.findOne({
    tokenHash: sha256(parsed.data.token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!record) return { ok: false, error: "Reset link is invalid or has expired." };

  record.usedAt = new Date();
  await record.save();
  await User.findByIdAndUpdate(record.userId, {
    passwordHash: await bcrypt.hash(parsed.data.password, 12),
  });
  return { ok: true, message: "Password updated. You can now log in." };
}

export async function updateProfile(_prev: unknown, formData: FormData): Promise<ActionResult> {
  const user = await requireUser("/profile");
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await connectDB();
  const clash = await User.findOne({
    username: parsed.data.username,
    _id: { $ne: user.id },
  }).lean();
  if (clash) return { ok: false, error: "Username already taken" };

  await User.findByIdAndUpdate(user.id, parsed.data);
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { ok: true, message: "Profile updated" };
}

export async function changePassword(_prev: unknown, formData: FormData): Promise<ActionResult> {
  const user = await requireUser("/profile");
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  if (next.length < 8) return { ok: false, error: "New password must be at least 8 characters" };

  await connectDB();
  const doc = await User.findById(user.id).select("+passwordHash");
  if (!doc || !(await bcrypt.compare(current, doc.passwordHash))) {
    return { ok: false, error: "Current password is incorrect" };
  }
  doc.passwordHash = await bcrypt.hash(next, 12);
  await doc.save();
  return { ok: true, message: "Password changed" };
}
