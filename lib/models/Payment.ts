import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PAYMENT_STATUSES } from "../constants.ts";

const paymentSchema = new Schema(
  {
    reservationId: {
      type: Schema.Types.ObjectId,
      ref: "Reservation",
      required: true,
      unique: true, // one payment record per reservation
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    amount: { type: Number, required: true, min: 0 }, // KES, snapshot of contribution
    // M-Pesa transaction code, normalized to uppercase. Unique to prevent reuse.
    mpesaCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: /^[A-Z0-9]{8,12}$/,
    },
    proofUrl: { type: String, default: "" },
    status: { type: String, enum: PAYMENT_STATUSES, default: "submitted", index: true },
    rejectionReason: { type: String, default: "", maxlength: 300 },
    submittedAt: { type: Date, default: Date.now },
    verifiedAt: { type: Date, default: null },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

paymentSchema.index({ mpesaCode: 1 }, { unique: true });
paymentSchema.index({ status: 1, submittedAt: -1 });

export type PaymentDoc = InferSchemaType<typeof paymentSchema> & {
  _id: mongoose.Types.ObjectId;
};

// Re-register during development so schema edits hot-reload correctly.
if (process.env.NODE_ENV !== "production" && mongoose.models.Payment) {
  delete mongoose.models.Payment;
}

export default mongoose.model<PaymentDoc>("Payment", paymentSchema);
