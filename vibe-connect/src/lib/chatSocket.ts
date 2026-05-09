import { io, type Socket } from "socket.io-client";
import { getToken } from "@/lib/authSession";

function socketBaseUrl(): string {
  return import.meta.env.VITE_SOCKET_URL ?? import.meta.env.VITE_API_URL ?? "http://localhost:4000";
}

let socket: Socket | null = null;

export function getChatSocket(): Socket {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  if (socket?.connected) return socket;
  socket = io(socketBaseUrl(), {
    transports: ["websocket", "polling"],
    auth: { token },
  });
  return socket;
}

export function disconnectChatSocket(): void {
  socket?.disconnect();
  socket = null;
}
