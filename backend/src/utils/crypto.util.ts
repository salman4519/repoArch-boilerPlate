import crypto from "node:crypto";

/** SHA-256 hex digest. Used to store refresh tokens so a database leak exposes no usable tokens. */
export const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

export const randomId = () => crypto.randomUUID();
