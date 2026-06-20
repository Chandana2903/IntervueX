import express from "express";
import rateLimit from "express-rate-limit";
import { runCode } from "../controllers/codeController.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

const codeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/run", protectRoute, codeLimiter, runCode);

export default router;
