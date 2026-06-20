import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    participantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["waiting", "active", "ended"],
      default: "waiting",
      index: true,
    },
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    joinCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem",
      default: null,
    },
    customProblem: {
      title: { type: String, trim: true, default: "" },
      description: { type: String, trim: true, default: "" },
      difficulty: {
        type: String,
        enum: ["easy", "medium", "hard", ""],
        default: "",
      },
      inputFormat: { type: String, trim: true, default: "" },
      outputFormat: { type: String, trim: true, default: "" },
      constraints: { type: String, trim: true, default: "" },
      examples: [
        {
          input: { type: String, default: "" },
          output: { type: String, default: "" },
          explanation: { type: String, default: "" },
        },
      ],
      testCases: [
        {
          input: { type: String, required: true },
          output: { type: String, required: true },
          isHidden: { type: Boolean, default: false },
        },
      ],
    },
    allowedParticipantClerkId: {
      type: String,
      default: "",
      index: true,
    },
    currentLanguage: {
      type: String,
      default: "javascript",
    },
    currentCode: {
      type: Map,
      of: String,
      default: {},
    },
    interviewerFeedback: {
      type: String,
      default: "",
    },
    candidateRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    chatMessages: [
      {
        messageId: { type: String, required: true },
        senderClerkId: { type: String, default: "" },
        senderName: { type: String, default: "" },
        senderRole: { type: String, enum: ["interviewer", "candidate", "system"], default: "system" },
        text: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const Session = mongoose.model("Session", sessionSchema);

export default Session;
