import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3–20 chars: lowercase letters, numbers, underscores"),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(8, "At least 8 characters").max(128),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, "At least 8 characters").max(128),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3–20 chars: lowercase letters, numbers, underscores"),
  bio: z.string().trim().max(280).optional().default(""),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https?:\/\//.test(v), "Must be an http(s) URL")
    .optional()
    .default(""),
});

export const mpesaCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{8,12}$/, "Enter a valid M-Pesa code (8–12 letters/numbers)");

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(5000).optional().default(""),
  coverImage: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https?:\/\//.test(v), "Must be an http(s) URL")
    .optional()
    .default(""),
  category: z.string().trim().min(1),
  date: z.coerce.date(),
  startTime: z.string().trim().max(10).optional().default(""),
  endTime: z.string().trim().max(10).optional().default(""),
  venue: z.string().trim().min(2).max(160),
  location: z.string().trim().max(160).optional().default(""),
  contributionAmount: z.coerce.number().min(0),
  capacity: z.coerce.number().int().min(1).max(100000),
  reservationDeadline: z.coerce.date(),
  visibility: z.enum(["public", "members"]).default("public"),
});

export type ActionResult = { ok: boolean; error?: string; message?: string };
