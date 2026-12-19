import { Document, Types } from "mongoose";

export interface ISession extends Document {
    userId: Types.ObjectId;
    /** SHA-256 of the refresh token. The raw token is never stored. */
    tokenHash: string;
    /** Set when this token has been exchanged for a new one. */
    rotatedAt?: Date | null;
    userAgent?: string;
    ipAddress?: string;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

export default ISession;
