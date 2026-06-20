import { useUser } from "@clerk/react";
import confetti from "canvas-confetti";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Group as PanelGroup, Panel, Separator as PanelResizeHandle } from "react-resizable-panels";
import ChatPanel from "../components/ChatPanel";
import CodeEditorPanel from "../components/CodeEditorPanel";
import OutputPanel from "../components/OutputPanel";
import ProblemStatement from "../components/ProblemStatement";
import VideoCallUI from "../components/VideoCallUI";
import { submissionsApi } from "../api/submissions";
import { sessionApi } from "../api/sessions";
import { executeCode, runAgainstTestCases } from "../lib/piston";
import { buildJoinUrl, copyToClipboard, formatRelativeTime, getInitialCode, getProblemFromSession } from "../lib/utils";
import { useProblems } from "../hooks/useProblems";
import { useEndSession, useJoinSession, useSessionById } from "../hooks/useSessions";
import useStreamClient from "../hooks/useStreamClient";
import { useRealtimeSession } from "../hooks/useRealtimeSession";

const ROOM_TABS = ["chat", "participants", "history"];

function SessionConfirmModal({ open, title, description, confirmLabel, cancelLabel = "Cancel", onConfirm, onCancel }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#101827]">
        <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-50">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-white/10 dark:text-slate-200"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-2xl bg-rose-600 px-4 py-2 text-sm font-medium text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function SessionEndedModal({ open, onClose, message = "The interview session has ended." }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#101827]">
        <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-50">Session Ended</h3>
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{message}</p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-violet-600 px-4 py-2 text-sm font-medium text-white"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDuration(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export default function SessionPage({ theme }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const { data: sessionData, refetch } = useSessionById(id);
  const { data: problemsData } = useProblems();
  const joinSession = useJoinSession();
  const endSession = useEndSession();
  const session = sessionData?.session;
  const problems = useMemo(() => problemsData?.problems || [], [problemsData?.problems]);
  const joinCodeFromUrl = searchParams.get("code") || "";
  const problem = useMemo(() => getProblemFromSession(session, problems), [problems, session]);
  const isHost = session?.interviewer?._id === user?.id || session?.interviewer?.clerkId === user?.id;
  const isParticipant = session?.participant?._id === user?.id || session?.participant?.clerkId === user?.id;
  const canAccessRoom = Boolean(isHost || isParticipant || !session?.participant);
  const isLiveSession = session?.status === "active" || Boolean(session?.participant);

  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [drafts, setDrafts] = useState({});
  const [runResult, setRunResult] = useState(null);
  const [testSummary, setTestSummary] = useState(null);
  const [runStage, setRunStage] = useState("");
  const [activeRoomTab, setActiveRoomTab] = useState("chat");
  const [isRunning, setIsRunning] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [syncMessage, setSyncMessage] = useState("Waiting for a collaborator.");
  const [typingMessage, setTypingMessage] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showEndedModal, setShowEndedModal] = useState(false);
  const [endedMessage, setEndedMessage] = useState("The interview session has ended.");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submissionHistory, setSubmissionHistory] = useState([]);
  const [visibilityWarning, setVisibilityWarning] = useState("");
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const saveTimeoutRef = useRef(null);
  const lastLocalEditRef = useRef(0);
  const typingTimeoutRef = useRef(null);

  const stream = useStreamClient(session, Boolean(session && (isHost || isParticipant)));

  useEffect(() => {
    if (!session || !user || isHost || isParticipant || !canAccessRoom) {
      return;
    }

    joinSession
      .mutateAsync({
        sessionId: session._id,
        joinCode: joinCodeFromUrl || undefined,
        participantProfile: {
          id: user?.id,
          fullName: user?.fullName,
          emailAddress: user?.primaryEmailAddress?.emailAddress,
          imageUrl: user?.imageUrl,
        },
      })
      .then(() => refetch())
      .catch(() => null);
  }, [canAccessRoom, isHost, isParticipant, joinCodeFromUrl, joinSession, refetch, session, user]);

  useEffect(() => {
    if (!session?.createdAt) {
      return undefined;
    }

    function syncElapsed() {
      const startedAt = new Date(session.createdAt).getTime();
      const diffInSeconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
      setElapsedSeconds(diffInSeconds);
    }

    syncElapsed();
    const intervalId = window.setInterval(syncElapsed, 1000);
    return () => window.clearInterval(intervalId);
  }, [session?.createdAt]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const language = session.currentLanguage || "javascript";
    setSelectedLanguage(language);
    setDrafts((current) => ({
      ...current,
      [language]: current[language] || getInitialCode(problem, language),
    }));
  }, [problem, session]);

  useEffect(() => {
    if (!problem) {
      return;
    }

    setDrafts((current) => {
      const next = { ...current };
      const languages = ["javascript", "python", "java", "cpp", "c"];

      languages.forEach((language) => {
        const remoteCode = session?.currentCode?.[language] || session?.currentCode?.get?.(language);
        if (!next[language]) {
          next[language] = remoteCode || getInitialCode(problem, language);
        }
      });

      return next;
    });
  }, [problem, session]);

  useEffect(() => {
    if (!session?._id) {
      return;
    }

    setSubmissionHistory(sessionData?.submissions || []);
  }, [session?._id, sessionData?.submissions]);

  const {
    isConnected,
    emitCodeUpdate,
    emitTyping,
    emitLanguageChange,
    emitCandidateRunStarted,
    emitCandidateRunStatus,
    emitCandidateOutputUpdate,
    emitCandidateTestcaseUpdate,
    emitCandidateRunCompleted,
  } = useRealtimeSession(session?._id, {
    onCodeUpdate(payload) {
      if (!payload?.language || payload.userId === user?.id) {
        return;
      }

      if (Date.now() - lastLocalEditRef.current < 1500) {
        return;
      }

      setDrafts((current) => ({
        ...current,
        [payload.language]: payload.code,
      }));
      setSyncMessage(`${payload.name || "Collaborator"} updated ${payload.language}.`);
    },
    onLanguageChange(payload) {
      if (!payload?.language || payload.userId === user?.id) {
        return;
      }

      setSelectedLanguage(payload.language);
      setDrafts((current) => ({
        ...current,
        [payload.language]: current[payload.language] || getInitialCode(problem, payload.language),
      }));
      setSyncMessage(`${payload.name || "Collaborator"} switched to ${payload.language}.`);
    },
    onTyping(payload) {
      if (payload?.userId !== user?.id) {
        setTypingMessage(`${payload?.name || "Collaborator"} is typing...`);
        if (typingTimeoutRef.current) {
          window.clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = window.setTimeout(() => setTypingMessage(""), 1300);
      }
    },
    onSessionEnded() {
      setEndedMessage("The interview session has ended.");
      setShowEndedModal(true);
    },
    onExecutionStart(payload) {
      if (payload?.userId === user?.id) {
        return;
      }

      setIsRunning(true);
      setIsTesting(Boolean(payload?.stage === "Executing Test Cases"));
      setRunStage(payload?.stage || "Compiling");
      if (payload?.runResult) {
        setRunResult(payload.runResult);
      }
      if (payload?.testSummary) {
        setTestSummary(payload.testSummary);
      }
    },
    onExecutionStatus(payload) {
      if (payload?.userId === user?.id) {
        return;
      }

      setRunStage(payload?.stage || "");
      setIsRunning(Boolean(payload?.running));
      setIsTesting(Boolean(payload?.testing));
      if (payload?.runResult) {
        setRunResult(payload.runResult);
      }
      if (payload?.testSummary) {
        setTestSummary(payload.testSummary);
      }
    },
    onExecutionUpdate(payload) {
      if (payload?.userId === user?.id) {
        return;
      }

      if (payload?.runResult) {
        setRunResult(payload.runResult);
      }
      if (payload?.testSummary) {
        setTestSummary(payload.testSummary);
      }
      if (payload?.stage) {
        setRunStage(payload.stage);
      }
    },
    onExecutionComplete(payload) {
      if (payload?.userId === user?.id) {
        return;
      }

      setIsRunning(false);
      setIsTesting(false);
      setRunStage("Completed");
      if (payload?.runResult) {
        setRunResult(payload.runResult);
      }
      if (payload?.testSummary) {
        setTestSummary(payload.testSummary);
      }
    },
  });

  const code = drafts[selectedLanguage] || getInitialCode(problem, selectedLanguage);

  useEffect(() => {
    if (!session || !drafts[selectedLanguage]) {
      return;
    }

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await sessionApi.saveSessionState(session._id, {
          language: selectedLanguage,
          code: drafts[selectedLanguage],
        });
      } catch {
        return null;
      }
    }, 900);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [drafts, selectedLanguage, session]);

  useEffect(
    () => () => {
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (!session?._id) {
      return undefined;
    }

    function handleBlur() {
      setVisibilityWarning("Window focus lost.");
      setTabSwitchCount((count) => count + 1);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        setVisibilityWarning("Tab switched.");
        setTabSwitchCount((count) => count + 1);
        return;
      }

      setVisibilityWarning("");
    }

    window.addEventListener("blur", handleBlur);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [session?._id]);

  function handleCodeChange(nextCode) {
    lastLocalEditRef.current = Date.now();
    setDrafts((current) => ({
      ...current,
      [selectedLanguage]: nextCode,
    }));
    emitCodeUpdate({
      sessionId: session?._id,
      language: selectedLanguage,
      code: nextCode,
      userId: user?.id,
      name: user?.fullName || user?.username,
    });
    emitTyping({
      sessionId: session?._id,
      userId: user?.id,
      name: user?.fullName || user?.username,
    });
  }

  function handleLanguageChange(nextLanguage) {
    const starterCode = getInitialCode(problem, nextLanguage);
    setSelectedLanguage(nextLanguage);
    setDrafts((current) => ({
      ...current,
      [nextLanguage]: starterCode,
    }));
    emitLanguageChange({
      sessionId: session?._id,
      language: nextLanguage,
      userId: user?.id,
      name: user?.fullName || user?.username,
      code: starterCode,
    });
  }

  async function handleRunCode() {
    setIsRunning(true);
    setRunStage("Compiling");
    setRunResult(null);
    setTestSummary(null);
    let result = null;
    emitCandidateRunStarted({
      sessionId: session?._id,
      userId: user?.id,
      name: user?.fullName || user?.username,
      stage: "Compiling",
    });
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 160));
      setRunStage("Running");
      emitCandidateRunStatus({
        sessionId: session?._id,
        userId: user?.id,
        name: user?.fullName || user?.username,
        stage: "Running",
        running: true,
      });
      await new Promise((resolve) => window.setTimeout(resolve, 160));
      const sampleInput = problem?.examples?.[0]?.input || problem?.testCases?.[0]?.input || "";
      result = await executeCode(selectedLanguage, code, sampleInput, problem);
      setRunResult(result);
      setRunStage("Completed");
      emitCandidateOutputUpdate({
        sessionId: session?._id,
        userId: user?.id,
        name: user?.fullName || user?.username,
        stage: "Completed",
        runResult: result,
      });
    } finally {
      setIsRunning(false);
      emitCandidateRunCompleted({
        sessionId: session?._id,
        userId: user?.id,
        name: user?.fullName || user?.username,
        stage: "Completed",
        runResult: result,
      });
      window.setTimeout(() => setRunStage(""), 1200);
    }
  }

  async function handleRunTests() {
    setIsTesting(true);
    setRunStage("Executing Test Cases");
    setRunResult(null);
    let summary = null;
    emitCandidateRunStarted({
      sessionId: session?._id,
      userId: user?.id,
      name: user?.fullName || user?.username,
      stage: "Executing Test Cases",
    });
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 160));
      summary = await runAgainstTestCases(selectedLanguage, code, problem?.testCases || [], problem);
      setTestSummary(summary);
      setRunStage("Completed");
      emitCandidateTestcaseUpdate({
        sessionId: session?._id,
        userId: user?.id,
        name: user?.fullName || user?.username,
        stage: "Executing Test Cases",
        testSummary: summary,
      });

      const submission = {
        userId: user?.id,
        sessionId: session?._id,
        code,
        language: selectedLanguage,
        results: summary.results,
        verdict: summary.verdict,
        executionTime: summary.executionTime,
      };

      const savedSubmission = await submissionsApi.save(submission);
      setSubmissionHistory((current) => {
        if (current.some((item) => item._id === savedSubmission?._id)) {
          return current;
        }
        return [savedSubmission, ...current];
      });
      refetch();

      if (summary.verdict === "accepted") {
        confetti({ particleCount: 80, spread: 90, origin: { y: 0.7 } });
      }
    } finally {
      setIsTesting(false);
      emitCandidateRunCompleted({
        sessionId: session?._id,
        userId: user?.id,
        name: user?.fullName || user?.username,
        stage: "Completed",
        testSummary: summary,
      });
      window.setTimeout(() => setRunStage(""), 1200);
    }
  }

  async function handleCopyInvite() {
    const copied = await copyToClipboard(buildJoinUrl(session._id, session.joinCode));
    setInviteStatus(copied ? "Invite link copied." : "Copy failed. Share the code manually.");
    window.setTimeout(() => setInviteStatus(""), 2500);
  }

  async function handleConfirmEndSession() {
    await endSession.mutateAsync(session._id);
    setShowEndConfirm(false);
    setEndedMessage("The interview session ended successfully.");
    setShowEndedModal(true);
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        Loading session...
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden px-3 py-3 sm:px-4 lg:px-6">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1520px] flex-col gap-3">
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-[2rem] font-extrabold tracking-[-0.06em] text-slate-950 dark:text-slate-50">
              Intervue<span className="text-violet-600 dark:text-violet-400">X</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              {isLiveSession ? "Live Interview" : "Waiting Room"}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="text-violet-600 dark:text-violet-400">⏱</span>
              <span>{formatDuration(elapsedSeconds)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>👥</span>
              <span>{session.participant ? "2 Participants" : "1 Participant"}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 dark:border-white/10 dark:bg-[#111b2e] dark:text-slate-200"
            >
              Invite
            </button>
            {isHost ? (
              <button
                type="button"
                onClick={() => setShowEndConfirm(true)}
                className="rounded-2xl border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 dark:border-rose-500/30 dark:bg-[#111b2e] dark:text-rose-300"
              >
                End session
              </button>
            ) : null}
          </div>
        </header>

        {isHost && !isLiveSession ? (
          <div className="shrink-0 rounded-[24px] border border-violet-200 bg-violet-50 px-4 py-4 text-sm text-slate-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-slate-200">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-300">
                  Candidate Invite
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold tracking-[0.28em] text-violet-700 shadow-sm dark:bg-slate-950 dark:text-violet-300">
                    Code: {session.joinCode || "N/A"}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Share this code or the full invite link below.
                  </span>
                </div>
                <div className="mt-3 break-all rounded-2xl border border-white/70 bg-white/80 px-3 py-2 font-mono text-xs text-slate-600 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-300">
                  {buildJoinUrl(session._id, session.joinCode)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="rounded-2xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
              >
                Copy invite link
              </button>
            </div>
            {inviteStatus ? <div className="mt-3 text-xs font-medium text-violet-700 dark:text-violet-300">{inviteStatus}</div> : null}
          </div>
        ) : null}

        <div className="shrink-0 rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 dark:border-white/10 dark:bg-[#111b2e] dark:text-slate-300">
          {syncMessage}
          {typingMessage ? ` · ${typingMessage}` : ""}
          {" "}
          {isConnected ? "Socket connected." : "Falling back to saved state sync."}
          {visibilityWarning ? ` · ${visibilityWarning} (${tabSwitchCount})` : ""}
        </div>

        <div className="grid min-h-0 flex-1 gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
          <PanelGroup direction="horizontal" className="flex min-h-0 gap-3">
            <Panel defaultSize={34} minSize={24} className="min-h-0">
              <ProblemStatement problem={problem} />
            </Panel>
            <PanelResizeHandle className="hidden xl:block w-1 shrink-0 rounded-full bg-transparent transition hover:bg-violet-300/70 dark:hover:bg-violet-500/40" />
            <Panel defaultSize={66} minSize={42} className="min-h-0">
              <div className="grid min-h-0 h-full gap-3 xl:grid-rows-[minmax(0,1fr)_minmax(0,0.72fr)]">
                <CodeEditorPanel
                  language={selectedLanguage}
                  code={code}
                  theme={theme}
                  onLanguageChange={handleLanguageChange}
                  onCodeChange={handleCodeChange}
                  onRunCode={handleRunCode}
                  onRunTests={handleRunTests}
                  isRunning={isRunning}
                  isTesting={isTesting}
                  isConnected={isConnected}
                  runStage={runStage}
                />
                <OutputPanel
                  runResult={runResult}
                  testSummary={testSummary}
                  runStage={runStage}
                  isRunning={isRunning}
                  isTesting={isTesting}
                />
              </div>
            </Panel>
          </PanelGroup>

          <div className="flex min-h-0 h-full flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111b2e]">
            <div className="shrink-0 p-2.5">
              <VideoCallUI
                session={session}
                streamClient={stream.streamClient}
                call={stream.call}
                loading={stream.isInitializingCall}
                error={stream.error}
                onLeave={() => navigate("/dashboard")}
              />
            </div>

            <div className="shrink-0 border-t border-slate-200 px-3 py-2.5 dark:border-white/10">
              <div className="flex items-center gap-2">
                {ROOM_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveRoomTab(tab)}
                    className={`rounded-xl px-3 py-2 text-sm font-medium ${
                      activeRoomTab === tab
                        ? "bg-violet-600 text-white"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-100"
                    }`}
                  >
                    {tab === "history" ? "Submissions" : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 pb-3">
              {activeRoomTab === "chat" ? (
                <div className="flex h-full min-h-0 flex-col overflow-hidden">
                  <ChatPanel chatClient={stream.chatClient} channel={stream.channel} />
                </div>
              ) : null}

              {activeRoomTab === "participants" ? (
                <div className="h-full min-h-0 space-y-3 overflow-y-auto pr-1 scroll-smooth overscroll-contain">
                  {[session.interviewer, session.participant].filter(Boolean).map((participant, index) => (
                    <div key={participant?._id || index} className="rounded-[20px] border border-slate-200 p-4 dark:border-white/10">
                      <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                        {participant?.name || "Participant"}
                      </div>
                      <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {index === 0 ? "Interviewer" : "Candidate"}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {activeRoomTab === "history" ? (
                <div className="h-full min-h-0 space-y-3 overflow-y-auto pr-1 scroll-smooth overscroll-contain">
                  {submissionHistory.length ? (
                    submissionHistory.map((submission) => (
                      <div key={submission._id} className="rounded-[20px] border border-slate-200 p-4 dark:border-white/10">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                              {submission.userId?.name || user?.fullName || "Candidate"}
                            </div>
                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {submission.language} • {formatRelativeTime(submission.createdAt)}
                            </div>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-white/5 dark:text-slate-300">
                            {submission.verdict || "saved"}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-[20px] bg-slate-50 px-4 py-6 text-sm text-slate-500 dark:bg-[#0b1320] dark:text-slate-400">
                      No submissions yet. Run test cases to capture the candidate&apos;s attempt.
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <SessionConfirmModal
        open={showEndConfirm}
        title="End Session?"
        description="Are you sure you want to end this interview? This will disconnect the candidate too."
        confirmLabel="Yes, End Session"
        onConfirm={handleConfirmEndSession}
        onCancel={() => setShowEndConfirm(false)}
      />

      <SessionEndedModal
        open={showEndedModal}
        message={endedMessage}
        onClose={() => {
          setShowEndedModal(false);
          navigate("/dashboard", { replace: true, state: { notice: endedMessage } });
        }}
      />
    </div>
  );
}
