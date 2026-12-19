import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

/**
 * All configuration is validated once at startup. The app refuses to start with
 * missing or weak secrets instead of failing later at runtime.
 */
const schema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    MONGO_URI: z.string().min(1, "MONGO_URI is required"),
    JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
    JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
    /** Comma-separated list of allowed browser origins. */
    CORS_ORIGINS: z.string().default("http://localhost:5173"),
    /** Public self-registration. Off by default: admins create users. */
    ALLOW_PUBLIC_REGISTRATION: z
        .enum(["true", "false"])
        .default("false")
        .transform((v) => v === "true"),
    /** Number of reverse proxies in front of the app (for correct client IPs / rate limits). */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error(
        "❌ Invalid environment configuration:\n" +
            parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n")
    );
    process.exit(1);
}
if (parsed.data.JWT_ACCESS_SECRET === parsed.data.JWT_REFRESH_SECRET) {
    // eslint-disable-next-line no-console
    console.error("❌ JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different");
    process.exit(1);
}

export const env = {
    ...parsed.data,
    isProduction: parsed.data.NODE_ENV === "production",
    corsOrigins: parsed.data.CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean),
};
