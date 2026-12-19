import { z } from "zod";
import { Types } from "mongoose";

export const objectIdSchema = z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid id");
export const idParamsSchema = z.object({ id: objectIdSchema });

export const emailSchema = z.string().trim().toLowerCase().max(254).email("Invalid email address");
/** 8–128 chars with at least one letter and one number. */
export const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters")
    .regex(/[A-Za-z]/, "Password must contain a letter")
    .regex(/[0-9]/, "Password must contain a number");
export const nameSchema = z.string().trim().min(1, "Name is required").max(100);
