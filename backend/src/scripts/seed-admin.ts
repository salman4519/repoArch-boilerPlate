/* eslint-disable no-console -- CLI script */
/**
 * Creates the first admin account (public registration is off by default).
 *   SEED_ADMIN_NAME="Owner" SEED_ADMIN_EMAIL=owner@example.com SEED_ADMIN_PASSWORD='...' npm run seed:admin
 */
import mongoose from "mongoose";
import { connectDb } from "@/config/db.config";
import { UserRepository } from "@/repositories/user.repository";
import { createUserSchema } from "@/validators/user.validator";

async function main() {
    const input = createUserSchema.parse({
        name: process.env.SEED_ADMIN_NAME ?? "Admin",
        email: process.env.SEED_ADMIN_EMAIL,
        password: process.env.SEED_ADMIN_PASSWORD,
        role: "admin",
    });
    await connectDb();
    const users = new UserRepository();
    if (await users.findByEmail(input.email)) {
        console.log(`User ${input.email} already exists — nothing to do.`);
    } else {
        await users.createUser(input);
        console.log(`Admin ${input.email} created.`);
    }
    await mongoose.disconnect();
}

main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
});
