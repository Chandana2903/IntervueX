import express from "express";
import { createSubmission, listSubmissions } from "../controllers/submissionController.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

router.get("/", protectRoute, listSubmissions);
router.post("/", protectRoute, createSubmission);

export default router;
