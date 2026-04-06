import { Router } from "express";
import { AuthController } from "@/controllers/auth.controller";
import { AuthService } from "@/services/auth.service";
import { UserRepository } from "@/repositories/user.repository";
import { SessionRepository } from "@/repositories/session.repository";
import { authenticate } from "@/middlewares/auth.middleware";

/**
 * Composition root for auth routes.
 * Dependencies are wired here and injected through constructors,
 * keeping individual classes decoupled and testable.
 */
const userRepository = new UserRepository();
const sessionRepository = new SessionRepository();
const authService = new AuthService(userRepository, sessionRepository);
const authController = new AuthController(authService);

const authRouter = Router();

// Public routes
authRouter.post("/register", authController.register);
authRouter.post("/login", authController.login);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authController.logout);

// Protected routes
authRouter.post("/logout-all", authenticate, authController.logoutAll);
authRouter.get("/me", authenticate, authController.me);

export default authRouter;
