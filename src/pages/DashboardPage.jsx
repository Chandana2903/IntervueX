import { useUser } from "@clerk/react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout";
import { useSessions } from "../hooks/useSessions";
import { useProblems } from "../hooks/useProblems";
import { buildJoinUrl, copyToClipboard, formatRelativeTime, getDifficultyTone } from "../lib/utils";
import { sessionApi } from "../api/sessions";

function normalizeJoinCode(value = "") {
  return value.replace(/[^a-z0-9]/gi, "").toUpperCase();
}

function DifficultyPill({ difficulty }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${getDifficultyTone(difficulty)}`}>
      {(difficulty || "easy").toUpperCase()}
    </span>
  );
}

function Glyph({ children, tone = "violet" }) {
  const tones = {
    violet: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  };

  return (
    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold ${tones[tone]}`}>
      {children}
    </div>
  );
}

function SessionListCard({ session, primaryActionLabel, onPrimaryAction, compact = false }) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-sm font-bold text-white">
            {(session.problemTitle || "IX").slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="truncate text-base font-semibold text-slate-950 dark:text-slate-50">
                {session.problemTitle}
              </div>
              <DifficultyPill difficulty={session.difficulty} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span>{session.interviewer?.name || "Interviewer"}</span>
              <span>•</span>
              <span>{formatRelativeTime(session.createdAt)}</span>
              <span>•</span>
              <span>{session.participantCount}/2 participants</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!compact ? (
            <button
              type="button"
              onClick={() => copyToClipboard(buildJoinUrl(session._id, session.joinCode))}
              className="hidden rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 dark:border-white/10 dark:text-slate-300 md:inline-flex"
            >
              Copy Invite
            </button>
          ) : null}
          {primaryActionLabel ? (
            <button
              type="button"
              onClick={() => onPrimaryAction(session._id)}
              className="inline-flex h-10 items-center rounded-xl bg-violet-600 px-4 text-sm font-medium text-white transition hover:bg-violet-500"
            >
              {primaryActionLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PastSessionRow({ session, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(session._id)}
      className="flex w-full items-center justify-between rounded-[1.35rem] border border-slate-200 bg-white px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-violet-200 dark:border-white/10 dark:bg-slate-900"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <div className="truncate text-sm font-semibold text-slate-950 dark:text-slate-50">{session.problemTitle}</div>
          <DifficultyPill difficulty={session.difficulty} />
        </div>
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {formatRelativeTime(session.endedAt || session.createdAt)} • {session.participantCount}/2 participants
        </div>
      </div>
      <div className="text-sm text-slate-400">›</div>
    </button>
  );
}

export default function DashboardPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  const { data: sessionsData, isLoading } = useSessions();
  const { data: problemsData } = useProblems();
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  const sessions = useMemo(() => sessionsData?.sessions || [], [sessionsData?.sessions]);
  const problems = problemsData?.problems || [];
  const activeSessions = useMemo(
    () => sessions.filter((session) => session.status === "active" || session.status === "waiting"),
    [sessions]
  );
  const liveSession = activeSessions[0] || null;
  const pastSessions = useMemo(() => sessions.filter((session) => session.status === "ended"), [sessions]);
  const recentPastSessions = pastSessions.slice(0, 3);
  const notice = location.state?.notice || "";

  async function handleJoinByCode(event) {
    event.preventDefault();
    setJoinError("");
    setIsJoining(true);

    try {
      const code = normalizeJoinCode(joinCode);
      const response = await sessionApi.joinSession({ joinCode: code });
      navigate(`/session/${response.session._id}`);
    } catch (error) {
      setJoinError(error.response?.data?.message || error.message || "Unable to join with that code.");
    } finally {
      setIsJoining(false);
    }
  }

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Problems"
      actionLabel={undefined}
      actionTo={undefined}
      theme={theme}
      setTheme={setTheme}
    >
      {notice ? (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {notice}
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                  ∿
                </div>
                <div>
                  <div className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50">
                    Welcome back, {user?.firstName || user?.fullName || "Interviewer"}!
                  </div>
                  <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Ready to level up your coding interviews?
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/problems")}
                  className="hidden h-11 items-center rounded-2xl border border-slate-200 px-4 text-sm font-medium text-slate-600 dark:border-white/10 dark:text-slate-300 lg:inline-flex"
                >
                  Problems
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/create-session")}
                  className="inline-flex h-11 items-center rounded-2xl bg-violet-600 px-4 text-sm font-medium text-white transition hover:bg-violet-500"
                >
                  <span className="mr-2 text-base">+</span>
                  Create Session
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="mb-5 flex items-center gap-2 text-base font-semibold text-slate-950 dark:text-slate-50">
              <span className="text-violet-500">⌘</span>
              Overview
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[1.5rem] border border-slate-200 p-5 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <Glyph tone="violet">2</Glyph>
                  <div>
                    <div className="text-3xl font-semibold text-slate-950 dark:text-slate-50">{activeSessions.length}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Active Sessions</div>
                  </div>
                </div>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200 p-5 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <Glyph tone="emerald">6</Glyph>
                  <div>
                    <div className="text-3xl font-semibold text-slate-950 dark:text-slate-50">{sessions.length}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Total Sessions</div>
                  </div>
                </div>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200 p-5 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <Glyph tone="amber">∞</Glyph>
                  <div>
                    <div className="text-3xl font-semibold text-slate-950 dark:text-slate-50">{problems.length}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Problem Library</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-semibold text-slate-950 dark:text-slate-50">
                <span className="text-violet-500">◉</span>
                Live Sessions
              </div>
              <button
                type="button"
                onClick={() => navigate("/create-session")}
                className="text-sm font-medium text-violet-600 dark:text-violet-300"
              >
                View all
              </button>
            </div>

            {isLoading ? (
              <div className="rounded-[1.5rem] bg-slate-50 px-4 py-8 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                Loading sessions...
              </div>
            ) : liveSession ? (
              <SessionListCard
                session={liveSession}
                primaryActionLabel="Join Session"
                onPrimaryAction={(sessionId) => navigate(`/session/${sessionId}`)}
              />
            ) : (
              <div className="rounded-[1.5rem] bg-slate-50 px-4 py-8 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                No live sessions right now.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="mb-4 text-base font-semibold text-slate-950 dark:text-slate-50">Join with Invite Code</div>
            <form onSubmit={handleJoinByCode} className="space-y-4">
              <input
                value={joinCode}
                onChange={(event) => setJoinCode(normalizeJoinCode(event.target.value))}
                placeholder="Enter invite code"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm uppercase tracking-[0.2em] dark:border-white/10 dark:bg-slate-950"
              />
              {joinError ? <p className="text-sm text-rose-500">{joinError}</p> : null}
              <button
                type="submit"
                disabled={isJoining || !joinCode.trim()}
                className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-slate-950 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-violet-600 dark:hover:bg-violet-500"
              >
                {isJoining ? "Joining..." : "Join Session"}
              </button>
            </form>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-semibold text-slate-950 dark:text-slate-50">
                <span className="text-violet-500">◌</span>
                Your Past Sessions
              </div>
              <button
                type="button"
                onClick={() => navigate("/problems")}
                className="text-sm font-medium text-violet-600 dark:text-violet-300"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {recentPastSessions.length ? (
                recentPastSessions.map((session) => (
                  <PastSessionRow key={session._id} session={session} onOpen={(sessionId) => navigate(`/session/${sessionId}`)} />
                ))
              ) : (
                <div className="rounded-[1.5rem] bg-slate-50 px-4 py-8 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                  Completed interviews will appear here.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
