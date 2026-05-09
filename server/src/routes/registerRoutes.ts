import type { Express } from "express";
import type { Server as IOServer } from "socket.io";
import { authRouter } from "./auth.routes.js";
import { uploadRouter } from "./upload.routes.js";
import { requireAuth } from "../middleware/auth.js";
import { onboardingCompleteSchema } from "../validations/onboarding.js";
import * as onboardingService from "../modules/onboarding/onboarding.service.js";
import * as discoverService from "../modules/discover/discover.service.js";
import * as matchService from "../modules/matches/match.service.js";
import * as chatService from "../modules/chats/chat.service.js";
import * as profileReadService from "../modules/profiles/profileRead.service.js";
import * as meService from "../modules/users/me.service.js";
import { z } from "zod";

function paramId(v: string | string[] | undefined): string {
  if (typeof v !== "string" || !v) {
    const err = new Error("Bad id");
    (err as Error & { status: number }).status = 400;
    throw err;
  }
  return v;
}

const prefsSchema = z.object({
  notifyMatches: z.boolean().optional(),
  notifyMessages: z.boolean().optional(),
  messagePreviews: z.boolean().optional(),
  showOnDiscover: z.boolean().optional(),
});

export function registerRoutes(app: Express, io: IOServer) {
  app.use("/api/auth", authRouter);
  app.use("/api/uploads", uploadRouter);

  app.get("/api/me", requireAuth, async (req, res, next) => {
    try {
      const me = await meService.getMe(req.auth!.userId);
      res.json(me);
    } catch (e) {
      next(e);
    }
  });

  app.patch("/api/me/preferences", requireAuth, async (req, res, next) => {
    try {
      const body = prefsSchema.parse(req.body);
      await meService.updatePreferences(req.auth!.userId, body);
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  });

  app.post("/api/onboarding/complete", requireAuth, async (req, res, next) => {
    try {
      const body = onboardingCompleteSchema.parse(req.body);
      await onboardingService.completeOnboarding(req.auth!.userId, body);
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/discover", requireAuth, async (req, res, next) => {
    try {
      const filter = typeof req.query.filter === "string" ? req.query.filter : undefined;
      const list = await discoverService.listDiscoverCandidates(req.auth!.userId, filter);
      res.json(list);
    } catch (e) {
      next(e);
    }
  });

  app.post("/api/likes/:targetUserId", requireAuth, async (req, res, next) => {
    try {
      const out = await matchService.likeProfile(req.auth!.userId, paramId(req.params.targetUserId));
      res.json(out);
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/matches", requireAuth, async (req, res, next) => {
    try {
      const list = await matchService.listMatches(req.auth!.userId);
      res.json(list);
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/vibe-result", requireAuth, async (req, res, next) => {
    try {
      const me = await meService.getMe(req.auth!.userId);
      if (!me.profile.onboardingComplete || !me.profile.vibeLabel) {
        const err = new Error("Vibe not ready");
        (err as Error & { status: number }).status = 400;
        throw err;
      }
      res.json({
        label: me.profile.vibeLabel,
        tagline: me.profile.vibeTagline,
        summary: me.profile.vibeSummary,
        tags: me.profile.vibeTags,
        bars: me.profile.bars,
        match: me.profile.likelyMatchArchetypes,
      });
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/profiles/:userId", requireAuth, async (req, res, next) => {
    try {
      const dto = await profileReadService.getProfileForViewer(req.auth!.userId, paramId(req.params.userId));
      res.json(dto);
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/chat/threads", requireAuth, async (req, res, next) => {
    try {
      const threads = await chatService.listThreads(req.auth!.userId);
      res.json(threads);
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/chat/:peerUserId/messages", requireAuth, async (req, res, next) => {
    try {
      const messages = await chatService.listMessages(req.auth!.userId, paramId(req.params.peerUserId));
      res.json(messages);
    } catch (e) {
      next(e);
    }
  });

  app.post("/api/chat/:peerUserId/messages", requireAuth, async (req, res, next) => {
    try {
      const bodySchema = z.object({ body: z.string().min(1).max(8000) });
      const { body } = bodySchema.parse(req.body);
      const peerUserId = paramId(req.params.peerUserId);
      const saved = await chatService.sendMessage(req.auth!.userId, peerUserId, body);
      io.to(`conv:${saved.conversationId}`).emit("message_new", {
        ...saved,
        senderId: req.auth!.userId,
        peerUserId,
      });
      res.status(201).json(saved);
    } catch (e) {
      next(e);
    }
  });

  app.get("/api/chat/:peerUserId/suggestions", requireAuth, async (req, res, next) => {
    try {
      const list = await chatService.suggestionsForPeer(req.auth!.userId, paramId(req.params.peerUserId));
      res.json(list);
    } catch (e) {
      next(e);
    }
  });
}
