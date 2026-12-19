import { z } from "zod";
import { emailSchema, nameSchema, passwordSchema } from "@/validators/common.validator";

// `.strict()` rejects unknown keys — e.g. a client trying to send `role` or `isBlocked`.
export const registerSchema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema }).strict();

export const loginSchema = z
    .object({ email: emailSchema, password: z.string().min(1, "Password is required").max(128) })
    .strict();
