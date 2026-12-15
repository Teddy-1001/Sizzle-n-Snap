import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { EVENT_CATEGORIES, EVENT_STATUSES } from "../constants.ts";

const eventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "", maxlength: 5000 },
    coverImage: { type: String, default: "" },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, default: "" }, // "14:00"
    endTime: { type: String, default: "" },
    venue: { type: String, required: true, trim: true, maxlength: 160 },
    location: { type: String, default: "", trim: true, maxlength: 160 },
    contributionAmount: { type: Number, required: true, min: 0 }, // KES
    capacity: { type: Number, required: true, min: 1 },
    reservationDeadline: { type: Date, required: true },
    organizerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: EVENT_STATUSES, default: "published", index: true },
    visibility: { type: String, enum: ["public", "members"], default: "public" },
    // Denormalized counters — mutated only via atomic updates.
    confirmedCount: { type: Number, default: 0, min: 0 },
    waitlistCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

eventSchema.index({ date: 1, status: 1 });
eventSchema.index({ category: 1, date: 1 });

export type EventDoc = InferSchemaType<typeof eventSchema> & {
  _id: mongoose.Types.ObjectId;
};

export default (mongoose.models.Event as Model<EventDoc>) ||
  mongoose.model<EventDoc>("Event", eventSchema);
