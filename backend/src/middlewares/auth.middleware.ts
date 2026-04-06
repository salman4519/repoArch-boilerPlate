import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "@/utils/jwt.util";
import { HttpStatus } from "@/constants/status.constant";
import { HttpError } from "@/utils/http-error.utils";

/**
 * Global error handler middleware.
 * Catches HttpError instances and unknown errors uniformly.
 */
export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }

    // eslint-disable-next-line no-console
    console.error("Unhandled error:", err);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Internal server error",
    });
}

/**
 * Authentication middleware — verifies the access token from the Authorization header.
 * Attaches the decoded user payload to `req.user`.
 */
export function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        res.status(HttpStatus.UNAUTHORIZED).json({
            success: false,
            message: "Access token is required",
        });
        return;
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = verifyAccessToken(token);
        req.user = decoded;
        next();
    } catch {
        res.status(HttpStatus.UNAUTHORIZED).json({
            success: false,
            message: "Invalid or expired access token",
        });
    }
}

/**
 * Authorization middleware factory — restricts access to specific roles.
 * Must be used after `authenticate`.
 */
export function authorize(...roles: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const user = req.user;
        if (!user || !roles.includes(user.role)) {
            res.status(HttpStatus.FORBIDDEN).json({
                success: false,
                message: "Insufficient permissions",
            });
            return;
        }
        next();
    };
}
