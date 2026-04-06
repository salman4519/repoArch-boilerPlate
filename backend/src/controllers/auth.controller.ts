import { Request, Response, NextFunction } from "express";
import { IAuthService } from "@/core/interface/services/IAuth.service";
import { HttpStatus } from "@/constants/status.constant";
import { REFRESH_TOKEN_MAX_AGE_MS } from "@/utils/jwt.util";
import { AuthMessages } from "@/constants/response-message.constant";

const REFRESH_TOKEN_COOKIE = "refreshToken";

/**
 * AuthController — Handles HTTP concerns only (request parsing, response shaping, cookies).
 * All business logic is delegated to the injected AuthService.
 * Follows Single Responsibility Principle.
 */
export class AuthController {
    constructor(private authService: IAuthService) {}

    // ── Register ───────────────────────────────────────────
    register = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { name, email, password, role } = req.body;

            if (!name || !email || !password) {
                res.status(HttpStatus.BAD_REQUEST).json({
                    success: false,
                    message: AuthMessages.MISSING_FIELDS,
                });
                return;
            }

            const user = await this.authService.register({ name, email, password, role });

            res.status(HttpStatus.CREATED).json({
                success: true,
                message: AuthMessages.REGISTER_SUCCESS,
                data: user,
            });
        } catch (error) {
            next(error);
        }
    };

    // ── Login ──────────────────────────────────────────────
    login = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                res.status(HttpStatus.BAD_REQUEST).json({
                    success: false,
                    message: AuthMessages.MISSING_CREDENTIALS,
                });
                return;
            }

            const result = await this.authService.login(email, password, {
                userAgent: req.headers["user-agent"],
                ipAddress: req.ip,
            });

            this.setRefreshTokenCookie(res, result.tokens.refreshToken);

            res.status(HttpStatus.OK).json({
                success: true,
                message: AuthMessages.LOGIN_SUCCESS,
                data: {
                    user: result.user,
                    accessToken: result.tokens.accessToken,
                },
            });
        } catch (error) {
            next(error);
        }
    };

    // ── Refresh ────────────────────────────────────────────
    refresh = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currentToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
            if (!currentToken) {
                res.status(HttpStatus.UNAUTHORIZED).json({
                    success: false,
                    message: AuthMessages.NO_REFRESH_TOKEN,
                });
                return;
            }

            const tokens = await this.authService.refreshTokens(currentToken, {
                userAgent: req.headers["user-agent"],
                ipAddress: req.ip,
            });

            this.setRefreshTokenCookie(res, tokens.refreshToken);

            res.status(HttpStatus.OK).json({
                success: true,
                message: AuthMessages.TOKEN_REFRESHED,
                data: { accessToken: tokens.accessToken },
            });
        } catch (error) {
            next(error);
        }
    };

    // ── Logout ─────────────────────────────────────────────
    logout = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
            if (refreshToken) {
                await this.authService.logout(refreshToken);
            }

            res.clearCookie(REFRESH_TOKEN_COOKIE);
            res.status(HttpStatus.OK).json({
                success: true,
                message: AuthMessages.LOGOUT_SUCCESS,
            });
        } catch (error) {
            next(error);
        }
    };

    // ── Logout all devices ─────────────────────────────────
    logoutAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                res.status(HttpStatus.UNAUTHORIZED).json({
                    success: false,
                    message: AuthMessages.UNAUTHORIZED,
                });
                return;
            }

            await this.authService.logoutAll(userId);
            res.clearCookie(REFRESH_TOKEN_COOKIE);

            res.status(HttpStatus.OK).json({
                success: true,
                message: AuthMessages.LOGOUT_ALL_SUCCESS,
            });
        } catch (error) {
            next(error);
        }
    };

    // ── Get current user ───────────────────────────────────
    me = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                res.status(HttpStatus.UNAUTHORIZED).json({
                    success: false,
                    message: AuthMessages.UNAUTHORIZED,
                });
                return;
            }

            const user = await this.authService.getCurrentUser(userId);
            if (!user) {
                res.status(HttpStatus.NOT_FOUND).json({
                    success: false,
                    message: AuthMessages.USER_NOT_FOUND,
                });
                return;
            }

            res.status(HttpStatus.OK).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    // ── Cookie helper ──────────────────────────────────────
    private setRefreshTokenCookie(res: Response, token: string): void {
        res.cookie(REFRESH_TOKEN_COOKIE, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: REFRESH_TOKEN_MAX_AGE_MS,
            path: "/",
        });
    }
}
