import type { Server as IOServer } from "socket.io";
import { verifyAccessToken } from "../utils/jwt.js";
import {
  getConversationForPeers,
  sendMessage,
} from "../modules/chats/chat.service.js";

export function registerChatSockets(io: IOServer) {
  io.use((socket, next) => {
    try {
      const token =
        typeof socket.handshake.auth.token === "string"
          ? socket.handshake.auth.token
          : typeof socket.handshake.headers.authorization === "string"
            ? socket.handshake.headers.authorization.replace(/^Bearer\s+/i, "")
            : "";
      if (!token) throw new Error("no token");
      const payload = verifyAccessToken(token);
      socket.data.userId = payload.sub;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    socket.join(`user:${userId}`);

    socket.on(
      "typing",
      (payload: { peerUserId?: string; typing?: boolean }) => {
        if (!payload?.peerUserId) return;
        io.to(`user:${payload.peerUserId}`).emit("typing", {
          fromUserId: userId,
          typing: Boolean(payload.typing),
        });
      },
    );

    socket.on(
      "send_message",
      async (
        payload: { peerUserId?: string; body?: string },
        ack?: (args: unknown) => void,
      ) => {
        try {
          if (!payload?.peerUserId || !payload.body?.trim()) {
            ack?.({ ok: false, error: "Invalid payload" });
            return;
          }
          const saved = await sendMessage(userId, payload.peerUserId, payload.body);
          io.to(`conv:${saved.conversationId}`).emit("message_new", {
            ...saved,
            senderId: userId,
            peerUserId: payload.peerUserId,
          });
          ack?.({ ok: true, message: saved });
        } catch (e) {
          console.error(e);
          ack?.({ ok: false, error: "send_failed" });
        }
      },
    );

    socket.on("join_conversation", async (payload: { peerUserId?: string }) => {
      if (!payload?.peerUserId) return;
      const conv = await getConversationForPeers(userId, payload.peerUserId);
      if (conv) socket.join(`conv:${conv.id}`);
    });
  });
}
