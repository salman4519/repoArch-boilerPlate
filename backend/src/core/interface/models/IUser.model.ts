import { Document } from "mongoose";
import { Role } from "@/constants/roles.constant";

export interface IUser extends Document {
    name: string;
    email: string;
    /** Not returned by queries unless explicitly selected with `+password`. */
    password?: string;
    role: Role;
    isBlocked: boolean;
    failedLoginAttempts: number;
    lockUntil?: Date | null;
    lastLoginAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

/** The safe, public shape of a user (never includes password or lockout fields). */
export type PublicUser = Pick<IUser, "_id" | "name" | "email" | "role" | "isBlocked">;

export default IUser;
