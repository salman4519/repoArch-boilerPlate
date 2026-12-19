import IUser, { PublicUser } from "@/core/interface/models/IUser.model";

export const toPublicUser = (u: IUser): PublicUser => ({
    _id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    isBlocked: u.isBlocked,
});
