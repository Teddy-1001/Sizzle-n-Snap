/**
 * Seed script: creates an admin user + sample events.
 * Run with: npm run seed
 *
 * Env (from .env.local):
 *   SEED_ADMIN_EMAIL    default admin@sizzle.local
 *   SEED_ADMIN_PASSWORD default: generated and printed once
 */
import { randomBytes } from "node:crypto";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local may not exist in CI
}

const mongoose = (await import("mongoose")).default;
const { default: User } = await import("../lib/models/User.ts");
const { default: Event } = await import("../lib/models/Event.ts");

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/sizzle-n-snap";
await mongoose.connect(uri);
console.log(`Connected to ${uri}`);

const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@sizzle.local").toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? randomBytes(6).toString("hex");

const bcrypt = (await import("bcryptjs")).default;

let admin = await User.findOne({ email: adminEmail });
if (!admin) admin = await User.findOne({ username: "sizzle_admin" });
if (admin && admin.email !== adminEmail) admin.email = adminEmail;
if (!admin) {
  admin = await User.create({
    name: "Sizzle Admin",
    username: "sizzle_admin",
    email: adminEmail,
    passwordHash: await bcrypt.hash(adminPassword, 12),
    role: "admin",
    bio: "Official Sizzle-n-Snap organizer account.",
  });
  console.log(`Admin created: ${adminEmail} / ${adminPassword}  (change this password!)`);
} else {
  if (admin.role !== "admin") {
    admin.role = "admin";
    await admin.save();
  }
  console.log(`Admin already exists: ${adminEmail}`);
}

const day = 86_400_000;
const now = Date.now();

const samples = [
  {
    title: "End-of-Semester Cookout",
    category: "Cookout & BBQ",
    date: new Date(now + 10 * day),
    startTime: "14:00",
    endTime: "20:00",
    venue: "Central Park Gardens",
    location: "Behind the science block",
    contributionAmount: 300,
    capacity: 40,
    reservationDeadline: new Date(now + 8 * day),
    description:
      "Nyama choma, music and good vibes to close out the semester. Bring a blanket and your appetite. Meat and veggie options available.",
  },
  {
    title: "Pool Day Splash",
    category: "Swimming",
    date: new Date(now + 17 * day),
    startTime: "11:00",
    endTime: "17:00",
    venue: "Sunset Aquatics Centre",
    location: "Kileleshwa",
    contributionAmount: 500,
    capacity: 25,
    reservationDeadline: new Date(now + 14 * day),
    description: "Swimming, pool games and snacks. Entry + transport covered by the contribution.",
  },
  {
    title: "Board Games & Chill",
    category: "Game Night",
    date: new Date(now + 6 * day),
    startTime: "18:00",
    endTime: "22:00",
    venue: "Student Centre, Room 4",
    location: "Main campus",
    contributionAmount: 100,
    capacity: 20,
    reservationDeadline: new Date(now + 5 * day),
    description: "Uno, Catan, Monopoly deal and more. Snacks provided.",
  },
  {
    title: "Naivasha Road Trip",
    category: "Road Trip",
    date: new Date(now + 30 * day),
    startTime: "06:00",
    endTime: "21:00",
    venue: "Meet at main gate",
    location: "Naivasha",
    contributionAmount: 2500,
    capacity: 14,
    reservationDeadline: new Date(now + 24 * day),
    visibility: "members",
    description:
      "Full-day road trip: Hell's Gate cycling + boat ride. Contribution covers transport, park fees and lunch.",
  },
  {
    title: "Movie Sleepover Night",
    category: "Sleepover",
    date: new Date(now + 21 * day),
    startTime: "20:00",
    venue: "Hostel B common room",
    contributionAmount: 200,
    capacity: 15,
    reservationDeadline: new Date(now + 19 * day),
    description: "Blankets, popcorn and a movie marathon till morning.",
  },
  {
    title: "Arboretum Picnic",
    category: "Picnic",
    date: new Date(now - 14 * day),
    startTime: "12:00",
    venue: "Nairobi Arboretum",
    contributionAmount: 150,
    capacity: 30,
    reservationDeadline: new Date(now - 16 * day),
    description: "Chill picnic afternoon — frisbee, photos and homemade snacks.",
  },
] as const;

let created = 0;
for (const s of samples) {
  const exists = await Event.findOne({ title: s.title });
  if (exists) continue;
  await Event.create({
    ...s,
    slug: `${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${randomBytes(3).toString("hex")}`,
    organizerId: admin._id,
    status: "published",
    visibility: "visibility" in s ? s.visibility : "public",
  });
  created++;
}
console.log(`Events: ${created} created, ${samples.length - created} already existed`);
await mongoose.disconnect();
console.log("Done.");
