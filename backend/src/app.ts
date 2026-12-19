import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { env } from "@/config/env.config";
import authRouter from "@/routes/auth.routes";
import userRouter from "@/routes/user.routes";
import { errorHandler, notFoundHandler } from "@/middlewares/error.middleware";
import { apiLimiter } from "@/middlewares/rate-limit.middleware";

export function createApp() {
    const app = express();

    // ── Hardening ──────────────────────────────────────────
    app.disable("x-powered-by");
    app.set("trust proxy", env.TRUST_PROXY); // correct client IP behind a proxy (rate limits, logs)
    app.set("query parser", "simple"); // no nested objects in query strings (blocks ?a[$ne]=x)
    app.use(helmet());
    app.use(
        cors({
            origin: env.corsOrigins,
            credentials: true, // allow the refresh cookie
            allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
        })
    );
    app.use(express.json({ limit: "100kb" }));
    app.use(cookieParser());
    app.use("/api", apiLimiter);
    app.use("/api", (_req, res, next) => {
        res.set("Cache-Control", "no-store"); // API responses may contain personal data
        next();
    });

    // ── Routes ─────────────────────────────────────────────
    app.get("/api/health", (_req: Request, res: Response) => {
        res.json({ success: true, message: "API is running" });
    });
    app.use("/api/auth", authRouter);
    app.use("/api/users", userRouter);

    // ── Errors (must be last) ──────────────────────────────
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
}
