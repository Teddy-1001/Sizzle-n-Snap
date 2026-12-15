export const EVENT_CATEGORIES = [
  "Cookout & BBQ",
  "Swimming",
  "Sleepover",
  "Game Night",
  "Picnic",
  "Road Trip",
  "Birthday",
  "Other",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_STATUSES = [
  "pending",
  "published",
  "rejected",
  "cancelled",
  "completed",
  "draft",
] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const RESERVATION_STATUSES = ["confirmed", "waitlisted", "cancelled"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const PAYMENT_STATUSES = ["submitted", "verified", "rejected", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const USER_ROLES = ["member", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Derived payment display state for a reservation (a reservation may have no Payment doc yet). */
export type PaymentDisplayStatus = "unpaid" | PaymentStatus;
