import { IAuthService, LoginResult, TokenPair } from "@/core/interface/services/IAuth.service";
import { IUserRepository } from "@/core/interface/repositories/IUser.repository";
import { ISessionRepository } from "@/core/interface/repositories/ISession.repository";
import { IUser } from "@/core/interface/models/IUser.model";
import { comparePassword } from "@/utils/bcrypt.util";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
    REFRESH_TOKEN_MAX_AGE_MS,
} from "@/utils/jwt.util";
import { createHttpError } from "@/utils/http-error.utils";
import { HttpStatus } from "@/constants/status.constant";
import { AuthMessages } from "@/constants/response-message.constant";
import { Types } from "mongoose";

/**
 * AuthService — business logic for authentication.
 *
 * Dependencies are injected via constructor (Dependency Inversion Principle).
 * This class depends only on repository interfaces, not concrete implementations,
 * making it testable and swappable.
 */
export class AuthService implements IAuthService {
    constructor(
        private userRepository: IUserRepository,
        private sessionRepository: ISessionRepository
    ) {}

    // ── Register ───────────────────────────────────────────
    async register(data: {
        name: string;
        email: string;
        password: string;
        role?: IUser["role"];
    }): Promise<Pick<IUser, "_id" | "name" | "email" | "role">> {
        const existing = await this.userRepository.findByEmail(data.email);
        if (existing) {
            throw createHttpError(HttpStatus.CONFLICT, AuthMessages.EMAIL_ALREADY_EXISTS);
        }

        const user = await this.userRepository.createUser({
            name: data.name,
            email: data.email,
            password: data.password, // hashed by the pre-save hook in user model
            role: data.role ?? "admin",
        });

        return { _id: user._id, name: user.name, email: user.email, role: user.role };
    }

    // ── Login ──────────────────────────────────────────────
    async login(
        email: string,
        password: string,
        meta?: { userAgent?: string; ipAddress?: string }
    ): Promise<LoginResult> {
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_CREDENTIALS);
        }

        if (user.isBlocked) {
            throw createHttpError(HttpStatus.FORBIDDEN, AuthMessages.ACCOUNT_BLOCKED);
        }

        if (!user.password) {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_CREDENTIALS);
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_CREDENTIALS);
        }

        const tokens = await this.generateAndPersistTokens(
            user._id.toString(),
            user.role,
            meta
        );

        return {
            user: { _id: user._id, name: user.name, email: user.email, role: user.role },
            tokens,
        };
    }

    // ── Refresh ────────────────────────────────────────────
    async refreshTokens(
        currentRefreshToken: string,
        meta?: { userAgent?: string; ipAddress?: string }
    ): Promise<TokenPair> {
        // 1. Verify the token's signature and expiry
        let payload;
        try {
            payload = verifyRefreshToken(currentRefreshToken);
        } catch {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_REFRESH_TOKEN);
        }

        // 2. Check the token exists in DB (prevents reuse after rotation)
        const session = await this.sessionRepository.findByRefreshToken(currentRefreshToken);
        if (!session) {
            // Possible token reuse attack — invalidate all sessions for this user
            await this.sessionRepository.deleteAllByUserId(payload.userId);
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.SESSION_EXPIRED);
        }

        // 3. Delete old session (token rotation)
        await this.sessionRepository.deleteByRefreshToken(currentRefreshToken);

        // 4. Issue new pair
        return this.generateAndPersistTokens(payload.userId, payload.role, meta);
    }

    // ── Logout (single session) ────────────────────────────
    async logout(refreshToken: string): Promise<void> {
        await this.sessionRepository.deleteByRefreshToken(refreshToken);
    }

    // ── Logout all sessions ────────────────────────────────
    async logoutAll(userId: string): Promise<void> {
        await this.sessionRepository.deleteAllByUserId(userId);
    }

    // ── Get current user ───────────────────────────────────
    async getCurrentUser(
        userId: string
    ): Promise<Pick<IUser, "_id" | "name" | "email" | "role"> | null> {
        const user = await this.userRepository.getUserById(userId);
        if (!user) return null;
        return { _id: user._id, name: user.name, email: user.email, role: user.role };
    }

    // ── Private helpers ────────────────────────────────────
    private async generateAndPersistTokens(
        userId: string,
        role: string,
        meta?: { userAgent?: string; ipAddress?: string }
    ): Promise<TokenPair> {
        const accessToken = generateAccessToken({ userId, role });
        const refreshToken = generateRefreshToken({ userId, role });

        await this.sessionRepository.createSession({
            userId: new Types.ObjectId(userId) as unknown as Types.ObjectId, // Fix for ObjectId mismatch if any
            refreshToken,
            userAgent: meta?.userAgent,
            ipAddress: meta?.ipAddress,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS),
        });

        return { accessToken, refreshToken };
    }
}
