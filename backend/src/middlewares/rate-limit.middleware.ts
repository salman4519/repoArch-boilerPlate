import { rateLimit } from "express-rate-limit";
import { HttpResponse } from "@/constants/response-message.constant";
import { env } from "@/config/env.config";

const message = { success: false, message: HttpResponse.TOO_MANY_REQUESTS };
const skip = () => env.NODE_ENV === "test";

/** General API limit per IP. */
export const apiLimiter = rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: true, legacyHeaders: false, message, skip });

/** Strict limit for login / register / refresh per IP (password guessing). */
export const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false, message, skip });
