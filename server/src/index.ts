import http from "node:http";
import express from "express";
import { Server as IOServer } from "socket.io";
import { env } from "./config/env.js";
import { setupMiddleware } from "./app.js";
import { registerRoutes } from "./routes/registerRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { registerChatSockets } from "./sockets/chat.socket.js";

const app = express();
setupMiddleware(app);

const httpServer = http.createServer(app);
const io = new IOServer(httpServer, {
  cors: {
    origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
    credentials: true,
  },
});

registerRoutes(app, io);
app.use(errorHandler);

registerChatSockets(io);

httpServer.listen(env.PORT, () => {
  console.log(`API + Socket.IO listening on http://localhost:${env.PORT}`);
});
