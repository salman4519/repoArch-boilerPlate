import { Request, Response, CookieOptions } from "express";
import { IAuthService } from "@/core/interface/services/IAuth.service";
import { HttpStatus } from "@/constants/status.constant";
import { REFRESH_TOKEN_MAX_AGE_MS } from "@/utils/jwt.util";
import { AuthMessages } from "@/constants/response-message.constant";
import { createHttpError } from "@/utils/http-error.utils";
import { env } from "@/config/env.config";
import { z } from "zod";
import { loginSchema, registerSchema } from "@/validators/auth.validator";

type RegisterBody = z.infer<typeof registerSchema>;
type LoginBody = z.infer<typeof loginSchema>;

const readCookie = (req: Request): string | undefined => {
    const value: unknown = (req.cookies as Record<string, unknown> | undefined)?.[REFRESH_TOKEN_COOKIE];
    return typeof value === "string" && value ? value : undefined;
};

export const REFRESH_TOKEN_COOKIE = "refreshToken";

/** The refresh cookie is only ever sent to the auth endpoints, never to the rest of the API. */
const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "strict",
    path: "/api/auth",
};

/**
 * AuthController — HTTP concerns only (cookies, status codes, response shape).
 * Input is already validated by the `validate` middleware; business logic lives in AuthService.
 * Express 5 forwards rejected promises to the error handler, so no try/catch is needed.
 */
export class AuthController {
    constructor(private authService: IAuthService) {}

    register = async (req: Request, res: Response) => {
        const user = await this.authService.register(req.body as RegisterBody);
        res.status(HttpStatus.CREATED).json({ success: true, message: AuthMessages.REGISTER_SUCCESS, data: user });
    };

    login = async (req: Request, res: Response) => {
        const { email, password } = req.body as LoginBody;
        const result = await this.authService.login(email, password, this.meta(req));
        this.setRefreshCookie(res, result.tokens.refreshToken);
        res.status(HttpStatus.OK).json({
            success: true,
            message: AuthMessages.LOGIN_SUCCESS,
            data: { user: result.user, accessToken: result.tokens.accessToken },
        });
    };

    refresh = async (req: Request, res: Response) => {
        const current = readCookie(req);
        if (!current) {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.NO_REFRESH_TOKEN);
        }
        try {
            const { user, tokens } = await this.authService.refreshTokens(current, this.meta(req));
            this.setRefreshCookie(res, tokens.refreshToken);
            res.status(HttpStatus.OK).json({
                success: true,
                message: AuthMessages.TOKEN_REFRESHED,
                data: { accessToken: tokens.accessToken, user },
            });
        } catch (err) {
            res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
            throw err;
        }
    };

    logout = async (req: Request, res: Response) => {
        const refreshToken = readCookie(req);
        if (refreshToken) await this.authService.logout(refreshToken);
        res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
        res.status(HttpStatus.OK).json({ success: true, message: AuthMessages.LOGOUT_SUCCESS });
    };

    logoutAll = async (req: Request, res: Response) => {
        await this.authService.logoutAll(req.user!.userId);
        res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
        res.status(HttpStatus.OK).json({ success: true, message: AuthMessages.LOGOUT_ALL_SUCCESS });
    };

    me = async (req: Request, res: Response) => {
        const user = await this.authService.getCurrentUser(req.user!.userId);
        if (!user) throw createHttpError(HttpStatus.NOT_FOUND, AuthMessages.USER_NOT_FOUND);
        res.status(HttpStatus.OK).json({ success: true, data: user });
    };

    private meta(req: Request) {
        return { userAgent: req.headers["user-agent"], ipAddress: req.ip };
    }

    private setRefreshCookie(res: Response, token: string): void {
        res.cookie(REFRESH_TOKEN_COOKIE, token, { ...cookieOptions, maxAge: REFRESH_TOKEN_MAX_AGE_MS });
    }
}
