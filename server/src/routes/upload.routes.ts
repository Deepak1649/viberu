import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { getStorageAdapter } from "../services/storage/index.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

export const uploadRouter = Router();

uploadRouter.post("/", requireAuth, upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "Missing file" });
      return;
    }
    const adapter = getStorageAdapter();
    const stored = await adapter.save({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      originalName: req.file.originalname,
      folder: `profiles/${req.auth!.userId}`,
    });
    res.status(201).json({ url: stored.url });
  } catch (e) {
    next(e);
  }
});
