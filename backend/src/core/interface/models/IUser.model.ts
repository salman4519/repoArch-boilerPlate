import { Document } from 'mongoose';


// User Interface
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: "admin" | "coder" | "biller";
    isBlocked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export default IUser;