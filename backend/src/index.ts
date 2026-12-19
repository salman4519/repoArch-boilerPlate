import { env } from "@/config/env.config";
import { connectDb } from "@/config/db.config";
import { createApp } from "@/app";

const startServer = async () => {
    try {
        await connectDb();
        const server = createApp().listen(env.PORT, () => {
            // eslint-disable-next-line no-console
            console.log(`🚀 Server running on port ${env.PORT}`);
        });
        const shutdown = () => server.close(() => process.exit(0));
        process.on("SIGTERM", shutdown);
        process.on("SIGINT", shutdown);
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
};

void startServer();
