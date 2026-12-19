import { Router } from "express";
import { UserController } from "@/controllers/user.controller";
import { UserService } from "@/services/user.service";
import { UserRepository } from "@/repositories/user.repository";
import { SessionRepository } from "@/repositories/session.repository";
import { authenticate, authorize } from "@/middlewares/auth.middleware";
import { validate } from "@/middlewares/validate.middleware";
import { idParamsSchema } from "@/validators/common.validator";
import { createUserSchema, updateUserSchema } from "@/validators/user.validator";

const userController = new UserController(new UserService(new UserRepository(), new SessionRepository()));

const userRouter = Router();
userRouter.use(authenticate, authorize("admin"));

userRouter.get("/", userController.list);
userRouter.post("/", validate({ body: createUserSchema }), userController.create);
userRouter.patch("/:id", validate({ params: idParamsSchema, body: updateUserSchema }), userController.update);

export default userRouter;
