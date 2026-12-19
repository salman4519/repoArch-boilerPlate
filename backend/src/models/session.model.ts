import { Schema, model } from "mongoose";
import { ISession } from "@/core/interface/models/ISession.model";

const sessionSchema = new Schema<ISession>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        tokenHash: { type: String, required: true, unique: true },
        rotatedAt: { type: Date, default: null },
        userAgent: { type: String, maxlength: 300 },
        ipAddress: { type: String, maxlength: 64 },
        expiresAt: {
            type: Date,
            required: true,
            index: { expireAfterSeconds: 0 }, // MongoDB TTL — auto-deletes expired docs
        },
    },
    { timestamps: true }
);

export const SessionModel = model<ISession>("Session", sessionSchema);
