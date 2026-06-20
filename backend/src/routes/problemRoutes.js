import express from "express";
import { createProblem, getProblemById, listProblems } from "../controllers/problemController.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

router.get("/", protectRoute, listProblems);
router.get("/:id", protectRoute, getProblemById);
router.post("/", protectRoute, createProblem);

export default router;
