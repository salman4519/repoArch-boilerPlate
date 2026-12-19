import { Router } from "express";
import { AuthController } from "@/controllers/auth.controller";
import { AuthService } from "@/services/auth.service";
import { UserRepository } from "@/repositories/user.repository";
import { SessionRepository } from "@/repositories/session.repository";
import { authenticate } from "@/middlewares/auth.middleware";
import { validate } from "@/middlewares/validate.middleware";
import { authLimiter } from "@/middlewares/rate-limit.middleware";
import { requireXhrHeader } from "@/middlewares/csrf.middleware";
import { loginSchema, registerSchema } from "@/validators/auth.validator";

/**
 * Composition root for auth routes: dependencies are wired here and injected
 * through constructors, keeping individual classes decoupled and testable.
 */
const authService = new AuthService(new UserRepository(), new SessionRepository());
const authController = new AuthController(authService);

const authRouter = Router();

// Public routes
authRouter.post("/register", authLimiter, validate({ body: registerSchema }), authController.register);
authRouter.post("/login", authLimiter, validate({ body: loginSchema }), authController.login);
authRouter.post("/refresh", authLimiter, requireXhrHeader, authController.refresh);
authRouter.post("/logout", requireXhrHeader, authController.logout);

// Protected routes
authRouter.post("/logout-all", authenticate, authController.logoutAll);
authRouter.get("/me", authenticate, authController.me);

export default authRouter;
