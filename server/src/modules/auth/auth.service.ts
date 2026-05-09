import { prisma } from "../../prisma/client.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import { signAccessToken } from "../../utils/jwt.js";
import type { z } from "zod";
import { signupSchema, loginSchema } from "../../validations/auth.js";

export async function signup(input: z.infer<typeof signupSchema>) {
  const exists = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (exists) {
    const err = new Error("Email already registered");
    (err as Error & { status: number }).status = 409;
    throw err;
  }

  const passwordHash = await hashPassword(input.password);
  const email = input.email.toLowerCase();

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      preferences: {
        create: { interestedInGenders: ["Everyone"] },
      },
      profile: {
        create: {
          displayName: input.displayName.trim(),
          age: 25,
          gender: "NON_BINARY",
          onboardingComplete: false,
          bio: "",
        },
      },
    },
    select: { id: true, email: true },
  });

  const token = signAccessToken({ sub: user.id, email: user.email });
  return { token, userId: user.id, email: user.email };
}

export async function login(input: z.infer<typeof loginSchema>) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    select: { id: true, email: true, passwordHash: true },
  });
  if (!user) {
    const err = new Error("Invalid credentials");
    (err as Error & { status: number }).status = 401;
    throw err;
  }
  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) {
    const err = new Error("Invalid credentials");
    (err as Error & { status: number }).status = 401;
    throw err;
  }
  const token = signAccessToken({ sub: user.id, email: user.email });
  return { token, userId: user.id, email: user.email };
}
