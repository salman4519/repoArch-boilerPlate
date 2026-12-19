import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { HttpStatus } from "@/constants/status.constant";
import { HttpResponse } from "@/constants/response-message.constant";
import { HttpError } from "@/utils/http-error.utils";
import { env } from "@/config/env.config";

export function notFoundHandler(_req: Request, res: Response): void {
    res.status(HttpStatus.NOT_FOUND).json({ success: false, message: HttpResponse.NOT_FOUND });
}

/** Global error handler. Turns known errors into clean responses; never leaks internals in production. */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    const send = (status: number, message: string, details?: unknown) =>
        res.status(status).json({ success: false, message, ...(details ? { details } : {}) });

    if (err instanceof HttpError) return void send(err.statusCode, err.message, err.details);

    if (err instanceof ZodError) {
        return void send(
            HttpStatus.BAD_REQUEST,
            HttpResponse.VALIDATION_FAILED,
            err.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
        );
    }
    if (err instanceof mongoose.Error.ValidationError) {
        return void send(
            HttpStatus.BAD_REQUEST,
            HttpResponse.VALIDATION_FAILED,
            Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }))
        );
    }
    if (err instanceof mongoose.Error.CastError) return void send(HttpStatus.BAD_REQUEST, HttpResponse.INVALID_ID);

    const e = err as { code?: number; type?: string; status?: number };
    if (e?.code === 11000) return void send(HttpStatus.CONFLICT, HttpResponse.ALREADY_EXISTS);
    if (e?.type === "entity.too.large") return void send(HttpStatus.PAYLOAD_TOO_LARGE, HttpResponse.PAYLOAD_TOO_LARGE);
    if (e?.type === "entity.parse.failed") return void send(HttpStatus.BAD_REQUEST, HttpResponse.MALFORMED_JSON);

    // eslint-disable-next-line no-console
    console.error("Unhandled error:", err);
    send(
        HttpStatus.INTERNAL_SERVER_ERROR,
        env.isProduction ? HttpResponse.INTERNAL_ERROR : String((err as Error)?.message ?? err)
    );
}
