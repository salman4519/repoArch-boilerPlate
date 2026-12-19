import { z } from "zod";
import { ROLES } from "@/constants/roles.constant";
import { emailSchema, nameSchema, passwordSchema } from "@/validators/common.validator";

export const createUserSchema = z
    .object({ name: nameSchema, email: emailSchema, password: passwordSchema, role: z.enum(ROLES) })
    .strict();

export const updateUserSchema = z
    .object({ name: nameSchema, role: z.enum(ROLES), isBlocked: z.boolean(), password: passwordSchema })
    .partial()
    .strict()
    .refine((v) => Object.keys(v).length > 0, "Nothing to update");
