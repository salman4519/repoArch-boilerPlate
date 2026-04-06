import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { env } from "./config/env.config";
import { connectDb } from "./config/db.config";
import authRouter from "./routes/auth.routes";
import { errorHandler } from "./middlewares/auth.middleware";

const app = express();
const PORT = env.PORT;

// ── Core middleware ────────────────────────────────────
app.use(cors({
    origin: "http://localhost:5173", // Allow frontend Vite dev server
    credentials: true, // Allow cookies to be sent back and forth
}));
app.use(express.json());
app.use(cookieParser());

// ── Routes ─────────────────────────────────────────────
app.get("/", (_req: Request, res: Response) => {
    res.json({ message: "Bodha API is running" });
});

app.use("/api/auth", authRouter);

// ── Error handler (must be last) ───────────────────────
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────
const startServer = async () => {
    try {
        await connectDb();

        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
};

void startServer();
