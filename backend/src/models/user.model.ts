import { Schema, model } from "mongoose";
import { hashPassword } from "@/utils/bcrypt.util";
import IUser from "@/core/interface/models/IUser.model";
import { ROLES, DEFAULT_ROLE } from "@/constants/roles.constant";

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
        },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ROLES, default: DEFAULT_ROLE },
        isBlocked: { type: Boolean, default: false },
        failedLoginAttempts: { type: Number, default: 0, select: false },
        lockUntil: { type: Date, default: null, select: false },
        lastLoginAt: { type: Date },
    },
    {
        timestamps: true,
        toJSON: {
            // Defence in depth: never serialise secrets even if they were selected.
            transform: (_doc, ret: Record<string, unknown>) => {
                delete ret.password;
                delete ret.failedLoginAttempts;
                delete ret.lockUntil;
                delete ret.__v;
                return ret;
            },
        },
    }
);

// Hash password before saving
userSchema.pre("save", async function () {
    if (this.isModified("password") && this.password) {
        this.password = await hashPassword(this.password);
    }
});

userSchema.index({ role: 1 });

export const UserModel = model<IUser>("User", userSchema);
