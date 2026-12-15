import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { RESERVATION_STATUSES } from "../constants.ts";

const reservationSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: RESERVATION_STATUSES, required: true, index: true },
    // Position in the waitlist (lower = earlier). Set only when status = waitlisted.
    waitlistPosition: { type: Number, default: null },
    reservedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One reservation record per member per event (re-reserving updates the same doc).
reservationSchema.index({ eventId: 1, userId: 1 }, { unique: true });
reservationSchema.index({ eventId: 1, status: 1, waitlistPosition: 1 });

export type ReservationDoc = InferSchemaType<typeof reservationSchema> & {
  _id: mongoose.Types.ObjectId;
};

// Re-register during development so schema edits hot-reload correctly.
if (process.env.NODE_ENV !== "production" && mongoose.models.Reservation) {
  delete mongoose.models.Reservation;
}

export default mongoose.model<ReservationDoc>("Reservation", reservationSchema);
