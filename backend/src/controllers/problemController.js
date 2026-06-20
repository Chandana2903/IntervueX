import Problem from "../models/Problem.js";

function normalizeProblemPayload(payload = {}) {
  return {
    title: payload.title?.trim() || "Untitled Problem",
    description: payload.description || "",
    difficulty: (payload.difficulty || "easy").toLowerCase(),
    inputFormat: payload.inputFormat || "",
    outputFormat: payload.outputFormat || "",
    constraints: payload.constraints || "",
    examples: Array.isArray(payload.examples) ? payload.examples.filter(Boolean) : [],
    testCases: Array.isArray(payload.testCases) ? payload.testCases.filter(Boolean) : [],
    tags: Array.isArray(payload.tags)
      ? payload.tags.filter(Boolean).map((tag) => String(tag).trim())
      : [],
    starterCode:
      payload.starterCode && typeof payload.starterCode === "object" ? payload.starterCode : {},
  };
}

export async function listProblems(req, res) {
  try {
    const problems = await Problem.find()
      .populate("createdBy", "name email profileImage clerkId")
      .sort({ createdAt: -1 });

    res.status(200).json({ problems });
  } catch (error) {
    console.error("listProblems error:", error);
    res.status(500).json({ message: "Failed to load problems" });
  }
}

export async function getProblemById(req, res) {
  try {
    const problem = await Problem.findById(req.params.id).populate(
      "createdBy",
      "name email profileImage clerkId"
    );

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    res.status(200).json({ problem });
  } catch (error) {
    console.error("getProblemById error:", error);
    res.status(500).json({ message: "Failed to load problem" });
  }
}

export async function createProblem(req, res) {
  try {
    const payload = normalizeProblemPayload(req.body);

    if (!payload.title) {
      return res.status(400).json({ message: "Problem title is required" });
    }

    const problem = await Problem.create({
      ...payload,
      createdBy: req.user._id,
      isCustom: true,
    });

    const populatedProblem = await Problem.findById(problem._id).populate(
      "createdBy",
      "name email profileImage clerkId"
    );

    res.status(201).json({ problem: populatedProblem });
  } catch (error) {
    console.error("createProblem error:", error);
    res.status(500).json({ message: "Failed to create problem" });
  }
}
