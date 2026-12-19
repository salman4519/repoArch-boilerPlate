import { Request, Response, NextFunction } from "express";
import { HttpStatus } from "@/constants/status.constant";
import { createHttpError } from "@/utils/http-error.utils";

/**
 * Extra CSRF guard for the cookie-authenticated endpoints (refresh / logout).
 * Browsers can't attach custom headers to cross-site form posts, and CORS blocks
 * them on cross-site fetches, so requiring this header stops forged requests
 * (on top of the SameSite=Strict cookie).
 */
export function requireXhrHeader(req: Request, _res: Response, next: NextFunction): void {
    if (req.headers["x-requested-with"] !== "XMLHttpRequest") {
        throw createHttpError(HttpStatus.FORBIDDEN, "Missing X-Requested-With header");
    }
    next();
}
