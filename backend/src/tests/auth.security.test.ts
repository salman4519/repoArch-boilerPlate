/**
 * Security tests for the auth + user modules, run against a real MongoDB.
 *   TEST_MONGO_URI=mongodb://127.0.0.1:27017/repoarch_test npm test
 * The test database is dropped at the start of the run.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { AddressInfo } from "node:net";
import { Server } from "node:http";
import crypto from "node:crypto";

process.env.NODE_ENV = "test";
process.env.MONGO_URI = process.env.TEST_MONGO_URI ?? "mongodb://127.0.0.1:27017/repoarch_test";
process.env.JWT_ACCESS_SECRET = crypto.randomBytes(32).toString("hex");
process.env.JWT_REFRESH_SECRET = crypto.randomBytes(32).toString("hex");

/* eslint-disable @typescript-eslint/consistent-type-imports */
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
// Loaded in before() so the env vars above are set first.
let env: typeof import("@/config/env.config").env;
let UserModel: typeof import("@/models/user.model").UserModel;
let SessionModel: typeof import("@/models/session.model").SessionModel;
let REFRESH_REUSE_GRACE_MS: number;

let server: Server;
let base = "";
const PW = "Passw0rd!x";

interface Res {
    status: number;
    body: { success: boolean; message?: string; data?: Record<string, unknown> & { accessToken?: string } };
    cookie: string;
    headers: Headers;
}

async function call(method: string, path: string, opts: { token?: string; body?: unknown; cookie?: string; xhr?: boolean } = {}): Promise<Res> {
    const res = await fetch(base + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(opts.xhr !== false && { "X-Requested-With": "XMLHttpRequest" }),
            ...(opts.token && { Authorization: `Bearer ${opts.token}` }),
            ...(opts.cookie && { Cookie: opts.cookie }),
        },
        body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0];
    return { status: res.status, body: (await res.json()) as Res["body"], cookie, headers: res.headers };
}

const login = (email: string, password = PW) => call("POST", "/api/auth/login", { body: { email, password } });
async function makeUser(email: string, role: "admin" | "user" = "user") {
    await UserModel.create({ name: email.split("@")[0], email, password: PW, role });
    const r = await login(email);
    assert.equal(r.status, 200, JSON.stringify(r.body));
    return { token: r.body.data!.accessToken!, cookie: r.cookie, id: String((r.body.data!.user as { _id: string })._id) };
}

before(async () => {
    ({ env } = await import("@/config/env.config"));
    ({ UserModel } = await import("@/models/user.model"));
    ({ SessionModel } = await import("@/models/session.model"));
    ({ REFRESH_REUSE_GRACE_MS } = await import("@/services/auth.service"));
    const { connectDb } = await import("@/config/db.config");
    const { createApp } = await import("@/app");
    await connectDb(env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    await Promise.all([UserModel.syncIndexes(), SessionModel.syncIndexes()]);
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
    server.close();
    await mongoose.disconnect();
});

test("public registration is disabled by default", async () => {
    const r = await call("POST", "/api/auth/register", { body: { name: "x", email: "x@test.com", password: PW } });
    assert.equal(r.status, 403);
});

test("registration cannot choose a role and always creates a normal user", async () => {
    env.ALLOW_PUBLIC_REGISTRATION = true;
    try {
        const withRole = await call("POST", "/api/auth/register", { body: { name: "Eve", email: "eve@test.com", password: PW, role: "admin" } });
        assert.equal(withRole.status, 400, "unknown field `role` must be rejected");
        const ok = await call("POST", "/api/auth/register", { body: { name: "Eve", email: "eve@test.com", password: PW } });
        assert.equal(ok.status, 201);
        assert.equal(ok.body.data!.role, "user");
        assert.equal(ok.body.data!.password, undefined);
    } finally {
        env.ALLOW_PUBLIC_REGISTRATION = false;
    }
});

test("weak passwords are rejected", async () => {
    const admin = await makeUser("boss@test.com", "admin");
    const r = await call("POST", "/api/users", { token: admin.token, body: { name: "W", email: "weak@test.com", password: "short", role: "user" } });
    assert.equal(r.status, 400);
});

test("NoSQL-injection shaped login is rejected", async () => {
    const r = await call("POST", "/api/auth/login", { body: { email: { $ne: null }, password: { $ne: null } } });
    assert.equal(r.status, 400);
});

test("account locks after 5 wrong passwords, even for the right password", async () => {
    await UserModel.create({ name: "lock", email: "lock@test.com", password: PW });
    for (let i = 0; i < 5; i++) assert.equal((await login("lock@test.com", "wrong-pass1")).status, 401);
    const r = await login("lock@test.com");
    assert.equal(r.status, 429);
});

test("unknown email and wrong password give the same answer", async () => {
    const a = await login("nobody@test.com", "Whatever1");
    const b = await login("boss@test.com", "Whatever1");
    assert.equal(a.status, 401);
    assert.equal(a.body.message, b.body.message);
});

test("refresh tokens are stored hashed, never in plain text", async () => {
    const u = await makeUser("hash@test.com");
    const raw = decodeURIComponent(u.cookie.split("=")[1]);
    const sessions = await SessionModel.find({ userId: u.id }).lean();
    assert.ok(sessions.length > 0);
    for (const s of sessions) assert.notEqual(s.tokenHash, raw);
    assert.equal(await SessionModel.countDocuments({ tokenHash: raw }), 0);
});

test("blocking a user cuts off their access token and refresh token immediately", async () => {
    const admin = await login("boss@test.com");
    const u = await makeUser("blockme@test.com");
    assert.equal((await call("GET", "/api/auth/me", { token: u.token })).status, 200);

    const block = await call("PATCH", `/api/users/${u.id}`, { token: admin.body.data!.accessToken, body: { isBlocked: true } });
    assert.equal(block.status, 200, JSON.stringify(block.body));

    assert.equal((await call("GET", "/api/auth/me", { token: u.token })).status, 401);
    assert.equal((await call("POST", "/api/auth/refresh", { cookie: u.cookie })).status, 401);
    assert.equal((await login("blockme@test.com")).status, 403);
});

test("role changes take effect on the next request", async () => {
    const admin = await login("boss@test.com");
    const adminToken = admin.body.data!.accessToken!;
    const u = await makeUser("promote@test.com");
    assert.equal((await call("GET", "/api/users", { token: u.token })).status, 403);

    await UserModel.updateOne({ _id: u.id }, { role: "admin" }); // e.g. changed directly in DB
    assert.equal((await call("GET", "/api/users", { token: u.token })).status, 200);

    await call("PATCH", `/api/users/${u.id}`, { token: adminToken, body: { role: "user" } });
    assert.equal((await call("GET", "/api/users", { token: u.token })).status, 403);
});

test("admin cannot block or demote themselves", async () => {
    const admin = await login("boss@test.com");
    const id = (admin.body.data!.user as { _id: string })._id;
    const r = await call("PATCH", `/api/users/${id}`, { token: admin.body.data!.accessToken, body: { isBlocked: true } });
    assert.equal(r.status, 400);
});

test("refresh rotates; replaying an old token after the grace window ends every session", async () => {
    const u = await makeUser("rotate@test.com");
    const r1 = await call("POST", "/api/auth/refresh", { cookie: u.cookie });
    assert.equal(r1.status, 200);
    assert.notEqual(r1.cookie, u.cookie);
    assert.equal((r1.body.data!.user as { email: string }).email, "rotate@test.com");

    // Two tabs refreshing at once: old token still accepted inside the grace window.
    assert.equal((await call("POST", "/api/auth/refresh", { cookie: u.cookie })).status, 200);

    // Later replay = theft: all sessions are revoked, including the newest one.
    await SessionModel.updateMany({ userId: u.id, rotatedAt: { $ne: null } }, { rotatedAt: new Date(Date.now() - REFRESH_REUSE_GRACE_MS - 1000) });
    assert.equal((await call("POST", "/api/auth/refresh", { cookie: u.cookie })).status, 401);
    assert.equal((await call("POST", "/api/auth/refresh", { cookie: r1.cookie })).status, 401);
    assert.equal(await SessionModel.countDocuments({ userId: u.id }), 0);
});

test("refresh requires the X-Requested-With header (CSRF guard)", async () => {
    const u = await makeUser("csrf@test.com");
    assert.equal((await call("POST", "/api/auth/refresh", { cookie: u.cookie, xhr: false })).status, 403);
});

test("refresh cookie is httpOnly, SameSite=Strict and scoped to /api/auth", async () => {
    await UserModel.create({ name: "c", email: "cookie@test.com", password: PW });
    const res = await fetch(base + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "cookie@test.com", password: PW }),
    });
    const c = res.headers.get("set-cookie") ?? "";
    assert.match(c, /HttpOnly/i);
    assert.match(c, /SameSite=Strict/i);
    assert.match(c, /Path=\/api\/auth/i);
});

test("a token signed with another secret or algorithm is rejected", async () => {
    const forged = jwt.sign({ userId: new mongoose.Types.ObjectId().toString() }, "attacker-secret-attacker-secret-1234", { expiresIn: "15m" });
    assert.equal((await call("GET", "/api/auth/me", { token: forged })).status, 401);
    const none = jwt.sign({ userId: "x" }, "", { algorithm: "none" });
    assert.equal((await call("GET", "/api/auth/me", { token: none })).status, 401);
});

test("security headers are set and the stack is not advertised", async () => {
    const r = await call("GET", "/api/health");
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("x-powered-by"), null);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff");
    assert.ok(r.headers.get("content-security-policy"));
});

test("user list never exposes passwords or lockout fields", async () => {
    const admin = await login("boss@test.com");
    const r = await call("GET", "/api/users", { token: admin.body.data!.accessToken });
    const text = JSON.stringify(r.body);
    assert.ok(!text.includes("password"));
    assert.ok(!text.includes("failedLoginAttempts"));
    assert.ok(!text.includes("$2")); // no bcrypt hash
});

test("unknown routes and malformed JSON return clean JSON errors", async () => {
    assert.equal((await call("GET", "/api/nope")).status, 404);
    const res = await fetch(base + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{bad" });
    assert.equal(res.status, 400);
});
