import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

import authRoutes from "./server/routes/auth.js";
import taskRoutes from "./server/routes/tasks.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Create HTTP server
  const server = http.createServer(app);

  // Bind Socket.io to the server
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    }
  });

  // Make socketio available in routers
  app.set("socketio", io);

  // Setup socket rooms to keep updates secured to separate users
  io.on("connection", (socket) => {
    // When client sends 'join' with their userId, join that private room
    socket.on("join", (userId: string) => {
      if (userId) {
        socket.join(userId);
        console.log(`Socket [${socket.id}] joined room [${userId}]`);
      }
    });

    socket.on("leave", (userId: string) => {
      if (userId) {
        socket.leave(userId);
        console.log(`Socket [${socket.id}] left room [${userId}]`);
      }
    });

    socket.on("disconnect", () => {
      console.log(`Socket [${socket.id}] disconnected`);
    });
  });

  // API Health Indicator
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Main API Endpoints
  app.use("/api/auth", authRoutes);
  app.use("/api/tasks", taskRoutes);

  // Configure Developer vs Production Environment Serving
  if (process.env.NODE_ENV !== "production") {
    // In development mode, proxy Vite requests
    console.log("Starting server in development mode; wrapping Vite Dev Server...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // In production mode, serve built statics
    console.log("Starting server in production mode; serving built assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind and listen
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Task Manager Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Critical server boot failure:", error);
});
