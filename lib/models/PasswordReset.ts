import mongoose, { Schema, type InferSchemaType } from "mongoose";

const passwordResetSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type PasswordResetDoc = InferSchemaType<typeof passwordResetSchema> & {
  _id: mongoose.Types.ObjectId;
};

// Re-register during development so schema edits hot-reload correctly.
if (process.env.NODE_ENV !== "production" && mongoose.models.PasswordReset) {
  delete mongoose.models.PasswordReset;
}

export default mongoose.model<PasswordResetDoc>("PasswordReset", passwordResetSchema);
