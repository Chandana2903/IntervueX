import express from "express";
import {
  createSession,
  endSession,
  getSessionById,
  joinSession,
  listSessions,
  postSessionMessage,
  saveSessionState,
} from "../controllers/sessionController.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

router.get("/", protectRoute, listSessions);
router.post("/create", protectRoute, createSession);
router.post("/create-session", protectRoute, createSession);
router.post("/join", protectRoute, joinSession);
router.post("/join-session", protectRoute, joinSession);
router.get("/:id", protectRoute, getSessionById);
router.post("/:id/messages", protectRoute, postSessionMessage);
router.patch("/:id/state", protectRoute, saveSessionState);
router.post("/:id/end", protectRoute, endSession);

export default router;
