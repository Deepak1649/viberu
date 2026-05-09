import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export type AccessPayload = { sub: string; email: string };

export function signAccessToken(payload: AccessPayload): string {
  const opts: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: "viberu-api",
  };
  return jwt.sign(payload, env.JWT_SECRET, opts);
}

export function verifyAccessToken(token: string): AccessPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: "viberu-api" });
  if (typeof decoded !== "object" || !decoded || !("sub" in decoded)) {
    throw new Error("Invalid token");
  }
  return { sub: decoded.sub as string, email: decoded.email as string };
}
