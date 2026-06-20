import express from "express";
import { ENV } from "./lib/env.js";
import { connectDB } from "./lib/db.js";
import path from "path";
import http from "http";
import { Server } from "socket.io";
import { serve } from "inngest/express";
import { inngest, functions } from "./lib/inngest.js";
const app = express();
import cors from "cors";
import dotenv from "dotenv";
import { clerkMiddleware } from "@clerk/express";
import chatRoutes from "./routes/chatRoutes.js";
import codeRoutes from "./routes/codeRoutes.js";
import problemRoutes from "./routes/problemRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";

dotenv.config();
const __dirname = path.resolve();
const server = http.createServer(app);
const allowedOrigins = new Set(
  [ENV.CLIENT_URL, process.env.CLIENT_URL, "http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"].filter(Boolean)
);
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  },
});
app.set("io", io);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(clerkMiddleware());
app.use("/api/inngest", serve({ client: inngest, functions }));
app.get("/help", (req, res) => {
    res.status(200).json({ msg: "success from api" });
});
app.get("/health", (req, res) => {
    res.status(200).json({ msg: "api is running" });
});
app.use("/api/chat", chatRoutes);
app.use("/api/code", codeRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/session", sessionRoutes);

io.on("connection", (socket) => {
  const sessionId = socket.handshake.query?.sessionId;
  if (sessionId) {
    socket.join(`session:${sessionId}`);
  }

  socket.on("session:code-update", (payload) => {
    if (!payload?.sessionId) {
      return;
    }
    socket.to(`session:${payload.sessionId}`).emit("session:code-updated", payload);
  });

  socket.on("session:typing", (payload) => {
    if (!payload?.sessionId) {
      return;
    }
    socket.to(`session:${payload.sessionId}`).emit("session:typing", payload);
  });

  socket.on("session:chat-message", (payload) => {
    if (!payload?.sessionId) {
      return;
    }
    socket.to(`session:${payload.sessionId}`).emit("session:chat-message", payload);
  });

  [
    "session:run-state",
    "session:run-result",
    "session:language-change",
    "session:presence",
    "session:activity",
    "session:violation",
    "candidate:run-started",
    "candidate:run-status",
    "candidate:output-update",
    "candidate:testcase-update",
    "candidate:run-completed",
  ].forEach(
    (eventName) => {
      socket.on(eventName, (payload) => {
        if (!payload?.sessionId) {
          return;
        }
        socket.to(`session:${payload.sessionId}`).emit(eventName, payload);
      });
    }
  );
});

const startServer = async () => {
    try {
        await connectDB();
        server.listen(ENV.PORT, () => {
            console.log("server running on port " + ENV.PORT);
        });
    } catch (error) {
        console.log(error);
    }
};

startServer();
