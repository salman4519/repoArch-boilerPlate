import mongoose from "mongoose";
import { env } from "./env.config";

export async function connectDb(uri: string = env.MONGO_URI) {
    mongoose.set("strictQuery", true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    // eslint-disable-next-line no-console
    if (env.NODE_ENV !== "test") console.log("MongoDB connected successfully");
}
