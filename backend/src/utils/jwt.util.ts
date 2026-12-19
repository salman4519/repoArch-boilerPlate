import jwt from "jsonwebtoken";
import { env } from "@/config/env.config";
import { randomId } from "@/utils/crypto.util";

/** Tokens carry only the user id. Role and blocked status are read from the database on each request. */
export interface TokenPayload {
    userId: string;
}

const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";
export const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const ISSUER = "repoarch";
const ALGORITHM = "HS256" as const;

export function generateAccessToken(payload: TokenPayload): string {
    return jwt.sign({ userId: payload.userId }, env.JWT_ACCESS_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
        algorithm: ALGORITHM,
        issuer: ISSUER,
        audience: "access",
    });
}

export function generateRefreshToken(payload: TokenPayload): string {
    // jwtid makes every token unique, even two issued in the same second.
    return jwt.sign({ userId: payload.userId }, env.JWT_REFRESH_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
        algorithm: ALGORITHM,
        issuer: ISSUER,
        audience: "refresh",
        jwtid: randomId(),
    });
}

function verify(token: string, secret: string, audience: string): TokenPayload {
    const decoded = jwt.verify(token, secret, { algorithms: [ALGORITHM], issuer: ISSUER, audience });
    if (typeof decoded !== "object" || typeof decoded.userId !== "string") {
        throw new Error("Malformed token");
    }
    return { userId: decoded.userId };
}

export const verifyAccessToken = (token: string) => verify(token, env.JWT_ACCESS_SECRET, "access");
export const verifyRefreshToken = (token: string) => verify(token, env.JWT_REFRESH_SECRET, "refresh");
