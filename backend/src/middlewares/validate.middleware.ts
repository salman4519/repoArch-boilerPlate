import { Request, Response, NextFunction } from "express";
import { z } from "zod";

interface Schemas { body?: z.ZodType; params?: z.ZodType; query?: z.ZodType }

/**
 * Validates request parts with zod. The parsed (typed, stripped) value replaces `req.body`;
 * params/query are validated and exposed on `res.locals` (Express 5 makes req.query read-only).
 * Errors reach the global error handler as ZodError → 400.
 */
export const validate = (schemas: Schemas) => (req: Request, res: Response, next: NextFunction): void => {
    if (schemas.body) req.body = schemas.body.parse(req.body ?? {});
    if (schemas.params) res.locals.params = schemas.params.parse(req.params);
    if (schemas.query) res.locals.query = schemas.query.parse(req.query);
    next();
};
