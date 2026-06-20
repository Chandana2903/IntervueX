import axiosInstance, { shouldUseRemoteApi } from "../lib/axios";
import { createJoinCode, createSessionId, normalizeProblem, normalizeSession, safeJsonParse } from "../lib/utils";

const STORAGE_KEY = "intervuex-local-sessions";

function normalizeInviteCode(value = "") {
  return String(value).replace(/[^a-z0-9]/gi, "").trim().toUpperCase();
}

function getLocalSessions() {
  if (typeof window === "undefined") {
    return [];
  }

  const stored = safeJsonParse(window.localStorage.getItem(STORAGE_KEY), []);
  return (Array.isArray(stored) ? stored : []).map(normalizeSession);
}

function setLocalSessions(sessions) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function updateLocalSession(nextSession) {
  const sessions = getLocalSessions();
  const filtered = sessions.filter((session) => session._id !== nextSession._id);
  setLocalSessions([normalizeSession(nextSession), ...filtered]);
  return normalizeSession(nextSession);
}

function getProfile(profile, fallbackName) {
  return {
    _id: profile?.id || createSessionId(),
    clerkId: profile?.id || "",
    name: profile?.fullName || profile?.name || fallbackName,
    email: profile?.emailAddress || profile?.email || "",
    profileImage: profile?.imageUrl || profile?.profileImage || "",
  };
}

function buildLocalSession(payload) {
  const now = new Date().toISOString();
  return normalizeSession({
    _id: createSessionId(),
    roomId: `room-${Math.random().toString(36).slice(2, 10)}`,
    joinCode: createJoinCode(),
    status: "waiting",
    interviewerId: getProfile(payload.interviewerProfile, "Interviewer"),
    participantId: null,
    allowedParticipantClerkId: payload.participantClerkId || "",
    currentLanguage: payload.initialLanguage || "javascript",
    currentCode: {},
    chatMessages: [],
    createdAt: now,
    updatedAt: now,
    problemId: payload.problemId
      ? {
          _id: payload.problemId,
          title: payload.problemTitle || "Interview Problem",
          difficulty: payload.problemDifficulty || "easy",
        }
      : null,
    customProblem: payload.customProblem ? normalizeProblem(payload.customProblem) : null,
  });
}

export const sessionApi = {
  async listSessions() {
    if (!shouldUseRemoteApi) {
      return {
        sessions: getLocalSessions(),
      };
    }

    try {
      const response = await axiosInstance.get("/sessions");
      return {
        ...response.data,
        sessions: [...(response.data.sessions || []).map(normalizeSession), ...getLocalSessions()],
      };
    } catch {
      return {
        sessions: getLocalSessions(),
      };
    }
  },

  async createSession(payload) {
    const buildLocalResponse = () => {
      const localSession = buildLocalSession(payload);
      updateLocalSession(localSession);
      return {
        session: localSession,
        joinUrl: `${window.location.origin}/session/${localSession._id}?code=${localSession.joinCode}`,
        source: "local",
      };
    };

    if (!shouldUseRemoteApi) {
      return buildLocalResponse();
    }

    try {
      const response = await axiosInstance.post("/sessions/create", payload);
      const remoteSession = response.data?.session || response.data;

      if (!remoteSession?._id) {
        throw new Error("Failed to create session");
      }

      return {
        ...response.data,
        session: normalizeSession(remoteSession),
      };
    } catch (error) {
      if (!shouldUseRemoteApi) {
        return buildLocalResponse();
      }

      throw error;
    }
  },

  async getSessionById(id) {
    if (!shouldUseRemoteApi) {
      const session = getLocalSessions().find((item) => item._id === id);
      if (!session) {
        throw new Error("Session not found");
      }
      return {
        session,
        submissions: [],
        source: "local",
      };
    }

    try {
      const response = await axiosInstance.get(`/sessions/${id}`);
      return {
        ...response.data,
        session: normalizeSession(response.data.session),
        submissions: response.data.submissions || [],
        chatMessages: response.data.chatMessages || response.data.session?.chatMessages || [],
      };
    } catch {
      const session = getLocalSessions().find((item) => item._id === id);
      if (!session) {
        throw new Error("Session not found");
      }
      return {
        session,
        submissions: [],
        chatMessages: session.chatMessages || [],
        source: "local",
      };
    }
  },

  async joinSession(payload) {
    const normalizedPayload = {
      ...payload,
      joinCode: normalizeInviteCode(payload.joinCode),
    };

    const buildLocalJoinResponse = () => {
      const sessions = getLocalSessions();
      const session = sessions.find(
        (item) => item._id === normalizedPayload.sessionId || item.joinCode === normalizedPayload.joinCode
      );

      if (!session) {
        throw new Error("Session not found");
      }

      if (session.participant && session.participant.clerkId && session.participant.clerkId !== payload.participantProfile?.id) {
        throw new Error("Session already has a participant");
      }

      const nextSession = {
        ...session,
        participantId: getProfile(payload.participantProfile, "Candidate"),
        participant: getProfile(payload.participantProfile, "Candidate"),
        status: "active",
        startedAt: session.startedAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return {
        session: updateLocalSession(nextSession),
        source: "local",
      };
    };

    if (!shouldUseRemoteApi) {
      return buildLocalJoinResponse();
    }

    try {
      const response = await axiosInstance.post("/sessions/join", normalizedPayload);
      const remoteSession = response.data?.session || response.data;

      if (!remoteSession?._id) {
        throw new Error("Failed to join session");
      }

      return {
        ...response.data,
        session: normalizeSession(remoteSession),
      };
    } catch (error) {
      if (!shouldUseRemoteApi) {
        return buildLocalJoinResponse();
      }

      throw error;
    }
  },

  async saveSessionState(id, payload) {
    if (!shouldUseRemoteApi) {
      const sessions = getLocalSessions();
      const session = sessions.find((item) => item._id === id);
      if (!session) {
        return { session: null };
      }
      const nextSession = {
        ...session,
        currentLanguage: payload.language || session.currentLanguage,
        currentCode: {
          ...(session.currentCode || {}),
          [payload.language]: payload.code,
        },
        updatedAt: new Date().toISOString(),
      };
      return { session: updateLocalSession(nextSession), source: "local" };
    }

    try {
      const response = await axiosInstance.patch(`/sessions/${id}/state`, payload);
      return response.data;
    } catch {
      const sessions = getLocalSessions();
      const session = sessions.find((item) => item._id === id);
      if (!session) {
        return { session: null };
      }
      const nextSession = {
        ...session,
        currentLanguage: payload.language || session.currentLanguage,
        currentCode: {
          ...(session.currentCode || {}),
          [payload.language]: payload.code,
        },
        updatedAt: new Date().toISOString(),
      };
      return { session: updateLocalSession(nextSession), source: "local" };
    }
  },

  async endSession(id) {
    if (!shouldUseRemoteApi) {
      const sessions = getLocalSessions();
      const session = sessions.find((item) => item._id === id);
      if (!session) {
        throw new Error("Session not found");
      }
      const nextSession = {
        ...session,
        status: "ended",
        endedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return { session: updateLocalSession(nextSession), source: "local" };
    }

    try {
      const response = await axiosInstance.post(`/sessions/${id}/end`);
      return response.data;
    } catch {
      const sessions = getLocalSessions();
      const session = sessions.find((item) => item._id === id);
      if (!session) {
        throw new Error("Session not found");
      }
      const nextSession = {
        ...session,
        status: "ended",
        endedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return { session: updateLocalSession(nextSession), source: "local" };
    }
  },

  async sendMessage(id, payload) {
    if (!shouldUseRemoteApi) {
      const sessions = getLocalSessions();
      const session = sessions.find((item) => item._id === id);
      if (!session) {
        throw new Error("Session not found");
      }

      const message = {
        messageId: `local-message-${Date.now()}`,
        senderClerkId: payload.senderClerkId || "",
        senderName: payload.senderName || "Participant",
        senderRole: payload.senderRole || "candidate",
        text: payload.text || "",
        createdAt: new Date().toISOString(),
      };

      const nextSession = {
        ...session,
        chatMessages: [...(session.chatMessages || []), message],
        updatedAt: new Date().toISOString(),
      };

      updateLocalSession(nextSession);
      return { message, source: "local" };
    }

    const response = await axiosInstance.post(`/sessions/${id}/messages`, payload);
    return response.data;
  },

  async getStreamToken() {
    if (!shouldUseRemoteApi) {
      throw new Error("Stream token unavailable in local-only mode");
    }

    const response = await axiosInstance.get("/chat/token");
    return response.data;
  },
};
