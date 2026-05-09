import { Router } from "express";
import { signupSchema, loginSchema } from "../validations/auth.js";
import * as authService from "../modules/auth/auth.service.js";

export const authRouter = Router();

authRouter.post("/signup", async (req, res, next) => {
  try {
    const body = signupSchema.parse(req.body);
    const out = await authService.signup(body);
    res.status(201).json(out);
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const out = await authService.login(body);
    res.json(out);
  } catch (e) {
    next(e);
  }
});
