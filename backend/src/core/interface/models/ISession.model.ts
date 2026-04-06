import { Document, Types } from "mongoose";

export interface ISession extends Document {
    userId: Types.ObjectId;
    refreshToken: string;
    userAgent?: string;
    ipAddress?: string;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

export default ISession;
