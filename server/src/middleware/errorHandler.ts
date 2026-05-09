import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Validation failed", details: err.flatten() });
    return;
  }
  console.error(err);
  const maybeStatus = typeof err === "object" && err && "status" in err ? (err as { status?: unknown }).status : undefined;
  const status = typeof maybeStatus === "number" && maybeStatus >= 400 && maybeStatus < 600 ? maybeStatus : 500;
  const message =
    typeof err === "object" && err && "message" in err ? String((err as Error).message) : "Server error";
  res.status(status).json({ error: message });
};
