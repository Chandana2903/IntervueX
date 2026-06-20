import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";

function getSocketUrl() {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  try {
    const url = new URL(apiUrl);
    return `${url.protocol}//${url.host}`;
  } catch {
    return "http://localhost:5000";
  }
}

export function useRealtimeSession(sessionId, handlers = {}) {
  const socketRef = useRef(null);
  const handlersRef = useRef(handlers);
  const [isConnected, setIsConnected] = useState(false);
  const socketUrl = useMemo(() => getSocketUrl(), []);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!sessionId) {
      return undefined;
    }

    const socket = io(socketUrl, {
      autoConnect: true,
      withCredentials: true,
      transports: ["websocket", "polling"],
      timeout: 1500,
      reconnectionAttempts: 1,
      query: {
        sessionId,
      },
    });

    socketRef.current = socket;

    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));

    socket.on("session:code-updated", (payload) => handlersRef.current.onCodeUpdate?.(payload));
    socket.on("session:typing", (payload) => handlersRef.current.onTyping?.(payload));
    socket.on("session:chat-message", (payload) => handlersRef.current.onChatMessage?.(payload));
    socket.on("session:ended", (payload) => handlersRef.current.onSessionEnded?.(payload));
    socket.on("session:run-state", (payload) => handlersRef.current.onRunState?.(payload));
    socket.on("session:run-result", (payload) => handlersRef.current.onRunResult?.(payload));
    socket.on("session:language-change", (payload) => handlersRef.current.onLanguageChange?.(payload));
    socket.on("session:presence", (payload) => handlersRef.current.onPresence?.(payload));
    socket.on("session:activity", (payload) => handlersRef.current.onActivity?.(payload));
    socket.on("session:violation", (payload) => handlersRef.current.onViolation?.(payload));
    socket.on("candidate:run-started", (payload) => handlersRef.current.onExecutionStart?.(payload));
    socket.on("candidate:run-status", (payload) => handlersRef.current.onExecutionStatus?.(payload));
    socket.on("candidate:output-update", (payload) => handlersRef.current.onExecutionUpdate?.(payload));
    socket.on("candidate:testcase-update", (payload) => handlersRef.current.onExecutionUpdate?.(payload));
    socket.on("candidate:run-completed", (payload) => handlersRef.current.onExecutionComplete?.(payload));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [sessionId, socketUrl]);

  const emitCodeUpdate = useCallback((payload) => socketRef.current?.emit("session:code-update", payload), []);
  const emitTyping = useCallback((payload) => socketRef.current?.emit("session:typing", payload), []);
  const emitChatMessage = useCallback((payload) => socketRef.current?.emit("session:chat-message", payload), []);
  const emitRunState = useCallback((payload) => socketRef.current?.emit("session:run-state", payload), []);
  const emitRunResult = useCallback((payload) => socketRef.current?.emit("session:run-result", payload), []);
  const emitLanguageChange = useCallback((payload) => socketRef.current?.emit("session:language-change", payload), []);
  const emitPresence = useCallback((payload) => socketRef.current?.emit("session:presence", payload), []);
  const emitActivity = useCallback((payload) => socketRef.current?.emit("session:activity", payload), []);
  const emitViolation = useCallback((payload) => socketRef.current?.emit("session:violation", payload), []);
  const emitCandidateRunStarted = useCallback((payload) => socketRef.current?.emit("candidate:run-started", payload), []);
  const emitCandidateRunStatus = useCallback((payload) => socketRef.current?.emit("candidate:run-status", payload), []);
  const emitCandidateOutputUpdate = useCallback(
    (payload) => socketRef.current?.emit("candidate:output-update", payload),
    []
  );
  const emitCandidateTestcaseUpdate = useCallback(
    (payload) => socketRef.current?.emit("candidate:testcase-update", payload),
    []
  );
  const emitCandidateRunCompleted = useCallback(
    (payload) => socketRef.current?.emit("candidate:run-completed", payload),
    []
  );

  return useMemo(
    () => ({
      isConnected,
      emitCodeUpdate,
      emitTyping,
      emitChatMessage,
      emitRunState,
      emitRunResult,
      emitLanguageChange,
      emitPresence,
      emitActivity,
      emitViolation,
      emitCandidateRunStarted,
      emitCandidateRunStatus,
      emitCandidateOutputUpdate,
      emitCandidateTestcaseUpdate,
      emitCandidateRunCompleted,
    }),
    [
      emitCandidateOutputUpdate,
      emitCandidateRunCompleted,
      emitCandidateRunStarted,
      emitCandidateRunStatus,
      emitCandidateTestcaseUpdate,
      emitActivity,
      emitChatMessage,
      emitCodeUpdate,
      emitPresence,
      emitRunResult,
      emitLanguageChange,
      emitRunState,
      emitTyping,
      emitViolation,
      isConnected,
    ]
  );
}
