import { Schema, model } from "mongoose";
import { ISession } from "@/core/interface/models/ISession.model";

const sessionSchema = new Schema<ISession>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        refreshToken: {
            type: String,
            required: true,
            unique: true,
        },
        userAgent: { type: String },
        ipAddress: { type: String },
        expiresAt: {
            type: Date,
            required: true,
            index: { expireAfterSeconds: 0 }, // MongoDB TTL — auto-deletes expired docs
        },
    },
    { timestamps: true }
);

// Compound index for efficient lookups
sessionSchema.index({ userId: 1, refreshToken: 1 });

export const SessionModel = model<ISession>("Session", sessionSchema);
