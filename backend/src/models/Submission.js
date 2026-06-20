import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    id: { type: String, default: "" },
    input: { type: String, default: "" },
    expected: { type: String, default: "" },
    actual: { type: String, default: "" },
    passed: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false },
    error: { type: String, default: "" },
    status: { type: String, default: "" },
    executionTime: { type: Number, default: null },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
      index: true,
    },
    code: { type: String, default: "" },
    language: { type: String, default: "javascript" },
    results: { type: [resultSchema], default: [] },
    verdict: { type: String, default: "saved" },
    executionTime: { type: Number, default: null },
    feedback: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5, default: null },
  },
  { timestamps: true }
);

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
