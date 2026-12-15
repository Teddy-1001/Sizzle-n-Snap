import "server-only";

/**
 * Email delivery. No provider is configured yet — set EMAIL_PROVIDER=resend and
 * RESEND_API_KEY to enable real delivery. Until then, callers should treat this
 * as a no-op (dev callers log links to the server console instead).
 */
export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  if (process.env.EMAIL_PROVIDER !== "resend" || !process.env.RESEND_API_KEY) {
    throw new Error("Email provider not configured");
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "Sizzle-n-Snap <noreply@example.com>",
      to,
      subject: "Reset your Sizzle-n-Snap password",
      text: `Reset your password using this link (valid 1 hour): ${resetUrl}`,
    }),
  });
  if (!res.ok) throw new Error(`Email send failed: ${res.status}`);
}
