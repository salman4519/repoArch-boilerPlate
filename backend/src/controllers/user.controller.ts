import { Request, Response } from "express";
import { IUserService } from "@/core/interface/services/IUser.service";
import { HttpStatus } from "@/constants/status.constant";
import { UserMessages } from "@/constants/response-message.constant";
import { z } from "zod";
import { createUserSchema, updateUserSchema } from "@/validators/user.validator";

/** Admin-only user management. */
export class UserController {
    constructor(private userService: IUserService) {}

    list = async (_req: Request, res: Response) => {
        res.status(HttpStatus.OK).json({ success: true, data: await this.userService.list() });
    };

    create = async (req: Request, res: Response) => {
        const user = await this.userService.create(req.body as z.infer<typeof createUserSchema>);
        res.status(HttpStatus.CREATED).json({ success: true, message: UserMessages.CREATED, data: user });
    };

    update = async (req: Request, res: Response) => {
        const { id } = res.locals.params as { id: string };
        const user = await this.userService.update(req.user!.userId, id, req.body as z.infer<typeof updateUserSchema>);
        res.status(HttpStatus.OK).json({ success: true, message: UserMessages.UPDATED, data: user });
    };
}
