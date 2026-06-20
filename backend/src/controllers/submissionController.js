import Session from "../models/Session.js";
import Submission from "../models/Submission.js";

export async function listSubmissions(req, res) {
  try {
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.status(400).json({ message: "sessionId is required" });
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const submissions = await Submission.find({ sessionId })
      .populate("userId", "name email profileImage clerkId")
      .sort({ createdAt: -1 });

    res.status(200).json({ submissions });
  } catch (error) {
    console.error("listSubmissions error:", error);
    res.status(500).json({ message: "Failed to load submissions" });
  }
}

export async function createSubmission(req, res) {
  try {
    const { sessionId, code = "", language = "javascript", results = [], verdict = "saved", executionTime = null } =
      req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "sessionId is required" });
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const isAllowed =
      session.interviewerId.toString() === req.user._id.toString() ||
      session.participantId?.toString() === req.user._id.toString();

    if (!isAllowed) {
      return res.status(403).json({ message: "You do not have access to submit for this session" });
    }

    const submission = await Submission.create({
      userId: req.user._id,
      sessionId,
      code,
      language,
      results: Array.isArray(results) ? results : [],
      verdict,
      executionTime,
    });

    const populatedSubmission = await Submission.findById(submission._id).populate(
      "userId",
      "name email profileImage clerkId"
    );

    res.status(201).json({ submission: populatedSubmission });
  } catch (error) {
    console.error("createSubmission error:", error);
    res.status(500).json({ message: "Failed to save submission" });
  }
}
