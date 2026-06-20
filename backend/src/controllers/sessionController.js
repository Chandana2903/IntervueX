import { nanoid } from "nanoid";
import { chatClient, streamClient } from "../lib/stream.js";
import { inngest } from "../lib/inngest.js";
import Problem from "../models/Problem.js";
import Session from "../models/Session.js";
import Submission from "../models/Submission.js";

function buildSessionPayload(session) {
  return session.toObject ? session.toObject() : session;
}

function buildChatMessage(session, user, text) {
  const isInterviewer = session.interviewerId?.toString() === user._id.toString();
  return {
    messageId: nanoid(12),
    senderClerkId: user.clerkId,
    senderName: user.name,
    senderRole: isInterviewer ? "interviewer" : "candidate",
    text: text.trim(),
    createdAt: new Date(),
  };
}

async function createStreamResources({ roomId, createdById, sessionId, sessionTitle }) {
  try {
    await streamClient.video.call("default", roomId).getOrCreate({
      data: {
        created_by_id: createdById,
        custom: {
          sessionId,
          sessionTitle,
        },
      },
    });

    const channel = chatClient.channel("messaging", roomId, {
      name: sessionTitle,
      created_by_id: createdById,
      members: [createdById],
    });

    await channel.create();
  } catch (error) {
    console.error("createStreamResources error:", error?.message || error);
  }
}

export async function createSession(req, res) {
  try {
    const {
      participantClerkId = "",
      problemId = null,
      customProblem = null,
      initialLanguage = "javascript",
    } = req.body;

    if (!problemId && !customProblem) {
      return res.status(400).json({ message: "Select or create a problem before starting a session." });
    }

    let resolvedProblemId = problemId;
    let resolvedCustomProblem = null;
    let sessionTitle = "Live Interview Session";

    if (problemId) {
      const problem = await Problem.findById(problemId);
      if (!problem) {
        return res.status(404).json({ message: "Problem not found" });
      }
      sessionTitle = problem.title;
    }

    if (!problemId && customProblem) {
      resolvedCustomProblem = customProblem;
      sessionTitle = customProblem.title || sessionTitle;
    }

    const roomId = `session-${nanoid(10)}`;
    const joinCode = nanoid(8).toUpperCase();

    const session = await Session.create({
      interviewerId: req.user._id,
      status: "waiting",
      roomId,
      joinCode,
      problemId: resolvedProblemId,
      customProblem: resolvedCustomProblem,
      allowedParticipantClerkId: participantClerkId,
      currentLanguage: initialLanguage,
    });

    await createStreamResources({
      roomId,
      createdById: req.user.clerkId,
      sessionId: session._id.toString(),
      sessionTitle,
    });

    await inngest.send({
      name: "interview/session.created",
      data: {
        sessionId: session._id.toString(),
        interviewerClerkId: req.user.clerkId,
        roomId,
      },
    }).catch(() => {});

    const populatedSession = await Session.findById(session._id)
      .populate("interviewerId", "name email profileImage clerkId")
      .populate("participantId", "name email profileImage clerkId")
      .populate("problemId");

    res.status(201).json({
      session: populatedSession,
      joinUrl: `${req.headers.origin || ""}/session/${session._id}?code=${joinCode}`,
    });
  } catch (error) {
    console.error("createSession error:", error);
    res.status(500).json({ message: "Failed to create session" });
  }
}

export async function joinSession(req, res) {
  try {
    const { joinCode, sessionId } = req.body;

    if (!joinCode && !sessionId) {
      return res.status(400).json({ message: "joinCode or sessionId is required" });
    }

    const query = joinCode ? { joinCode: String(joinCode).trim().toUpperCase() } : { _id: sessionId };
    const session = await Session.findOne(query);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (
      session.allowedParticipantClerkId &&
      session.allowedParticipantClerkId !== req.user.clerkId &&
      session.interviewerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "You are not invited to this session" });
    }

    if (session.participantId && session.participantId.toString() !== req.user._id.toString()) {
      return res.status(409).json({ message: "This session already has a participant" });
    }

    if (session.interviewerId.toString() !== req.user._id.toString()) {
      session.participantId = req.user._id;
    }

    if (session.status === "waiting") {
      session.status = "active";
      session.startedAt = new Date();
    }

    await session.save();

    const channel = chatClient.channel("messaging", session.roomId);
    await channel.addMembers([req.user.clerkId]).catch(() => {});

    const populatedSession = await Session.findById(session._id)
      .populate("interviewerId", "name email profileImage clerkId")
      .populate("participantId", "name email profileImage clerkId")
      .populate("problemId");

    await inngest.send({
      name: "interview/session.joined",
      data: {
        sessionId: session._id.toString(),
        userClerkId: req.user.clerkId,
      },
    }).catch(() => {});

    res.status(200).json({ session: populatedSession });
  } catch (error) {
    console.error("joinSession error:", error);
    res.status(500).json({ message: "Failed to join session" });
  }
}

export async function getSessionById(req, res) {
  try {
    const session = await Session.findById(req.params.id)
      .populate("interviewerId", "name email profileImage clerkId")
      .populate("participantId", "name email profileImage clerkId")
      .populate("problemId");

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const isInterviewer = session.interviewerId?._id?.toString() === req.user._id.toString();
    const isParticipant = session.participantId?._id?.toString() === req.user._id.toString();
    const isInvited =
      !session.allowedParticipantClerkId ||
      session.allowedParticipantClerkId === req.user.clerkId;

    if (!isInterviewer && !isParticipant && !isInvited) {
      return res.status(403).json({ message: "You do not have access to this session" });
    }

    const submissions = await Submission.find({ sessionId: session._id })
      .populate("userId", "name email profileImage clerkId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      session,
      submissions,
      chatMessages: session.chatMessages || [],
    });
  } catch (error) {
    console.error("getSessionById error:", error);
    res.status(500).json({ message: "Failed to load session" });
  }
}

export async function listSessions(req, res) {
  try {
    const sessions = await Session.find({
      $or: [{ interviewerId: req.user._id }, { participantId: req.user._id }],
    })
      .populate("interviewerId", "name email profileImage clerkId")
      .populate("participantId", "name email profileImage clerkId")
      .populate("problemId")
      .sort({ createdAt: -1 });

    const liveSessions = sessions.filter((session) => session.status !== "ended");

    res.status(200).json({
      sessions,
      summary: {
        activeSessions: sessions.filter((session) => session.status === "active").length,
        totalSessions: sessions.length,
        liveSessions: liveSessions.length,
      },
    });
  } catch (error) {
    console.error("listSessions error:", error);
    res.status(500).json({ message: "Failed to load sessions" });
  }
}

export async function endSession(req, res) {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.interviewerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the interviewer can end the session" });
    }

    session.status = "ended";
    session.endedAt = new Date();
    await session.save();

    req.app.get("io")?.to(`session:${session._id}`).emit("session:ended", {
      sessionId: session._id.toString(),
      endedAt: session.endedAt,
    });

    res.status(200).json({ session });
  } catch (error) {
    console.error("endSession error:", error);
    res.status(500).json({ message: "Failed to end session" });
  }
}

export async function postSessionMessage(req, res) {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const text = req.body?.text?.trim?.() || "";
    if (!text) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const isAllowed =
      session.interviewerId.toString() === req.user._id.toString() ||
      session.participantId?.toString() === req.user._id.toString();

    if (!isAllowed) {
      return res.status(403).json({ message: "You do not have access to this session chat" });
    }

    const message = buildChatMessage(session, req.user, text);
    session.chatMessages.push(message);
    await session.save();

    req.app.get("io")?.to(`session:${session._id}`).emit("session:chat-message", {
      sessionId: session._id.toString(),
      message,
    });

    res.status(201).json({ message });
  } catch (error) {
    console.error("postSessionMessage error:", error);
    res.status(500).json({ message: "Failed to send message" });
  }
}

export async function saveSessionState(req, res) {
  try {
    const { code, language } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const isAllowed =
      session.interviewerId.toString() === req.user._id.toString() ||
      session.participantId?.toString() === req.user._id.toString();

    if (!isAllowed) {
      return res.status(403).json({ message: "You do not have access to update this session" });
    }

    session.currentLanguage = language || session.currentLanguage;
    if (language && typeof code === "string") {
      session.currentCode.set(language, code);
    }
    await session.save();

    res.status(200).json({ session: buildSessionPayload(session) });
  } catch (error) {
    console.error("saveSessionState error:", error);
    res.status(500).json({ message: "Failed to save session state" });
  }
}
