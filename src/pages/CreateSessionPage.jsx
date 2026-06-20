import { useMemo, useState } from "react";
import { useUser } from "@clerk/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ProblemComposer from "../components/ProblemComposer";
import AppLayout from "../components/layouts/AppLayout";
import { EMPTY_PROBLEM_DRAFT, FALLBACK_PROBLEMS } from "../data/problems";
import { useCreateProblem, useProblems } from "../hooks/useProblems";
import { useCreateSession } from "../hooks/useSessions";
import { getDifficultyTone } from "../lib/utils";

export default function CreateSessionPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const initialSelected = searchParams.get("problem");
  const { data: problemsData } = useProblems();
  const createProblem = useCreateProblem();
  const createSession = useCreateSession();
  const [mode, setMode] = useState("library");
  const [selectedProblemId, setSelectedProblemId] = useState(initialSelected || FALLBACK_PROBLEMS[0]._id);
  const [candidateClerkId, setCandidateClerkId] = useState("");
  const [initialLanguage, setInitialLanguage] = useState("javascript");
  const [saveProblem, setSaveProblem] = useState(true);
  const [customProblem, setCustomProblem] = useState(EMPTY_PROBLEM_DRAFT);
  const [error, setError] = useState("");

  const problems = useMemo(() => {
    const available = problemsData?.problems || [];
    return available.length ? available : FALLBACK_PROBLEMS;
  }, [problemsData?.problems]);

  const selectedProblem = problems.find((problem) => problem._id === selectedProblemId) || problems[0];

  function isRemoteProblemId(value) {
    return /^[a-f0-9]{24}$/i.test(value || "");
  }

  async function handleCreateSession() {
    setError("");

    try {
      if (mode === "library" && !selectedProblem) {
        setError("Choose a problem or switch to custom mode.");
        return;
      }

      if (mode === "custom" && !customProblem.title.trim()) {
        setError("Custom problems need at least a title.");
        return;
      }

      const payload = {
        participantClerkId: candidateClerkId.trim(),
        initialLanguage,
        interviewerProfile: {
          id: user?.id,
          fullName: user?.fullName,
          emailAddress: user?.primaryEmailAddress?.emailAddress,
          imageUrl: user?.imageUrl,
        },
      };

      if (mode === "library") {
        if (selectedProblem && isRemoteProblemId(selectedProblem._id)) {
          payload.problemId = selectedProblem._id;
        } else {
          payload.customProblem = {
            ...selectedProblem,
            difficulty: selectedProblem?.difficulty || "easy",
          };
        }
        payload.problemTitle = selectedProblem?.title;
        payload.problemDifficulty = selectedProblem?.difficulty;
      } else if (saveProblem) {
        const result = await createProblem.mutateAsync(customProblem);
        if (result.source === "remote" && isRemoteProblemId(result.problem._id)) {
          payload.problemId = result.problem._id;
        } else {
          payload.customProblem = result.problem;
        }
      } else {
        payload.customProblem = customProblem;
      }

      const result = await createSession.mutateAsync(payload);
      if (!result?.session?._id) {
        throw new Error("Session was created without an id.");
      }
      navigate(`/session/${result.session._id}`);
    } catch (sessionError) {
      setError(
        sessionError?.response?.data?.message ||
          sessionError?.message ||
          "Unable to create the session."
      );
    }
  }

  return (
    <AppLayout title="Create Session" subtitle="Interview builder" theme={theme} setTheme={setTheme}>
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMode("library")}
              className={`rounded-2xl px-4 py-2 text-sm font-medium ${
                mode === "library"
                  ? "bg-violet-600 text-white"
                  : "border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
              }`}
            >
              Problem library
            </button>
            <button
              type="button"
              onClick={() => setMode("custom")}
              className={`rounded-2xl px-4 py-2 text-sm font-medium ${
                mode === "custom"
                  ? "bg-violet-600 text-white"
                  : "border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
              }`}
            >
              Write live problem
            </button>
          </div>

          {mode === "library" ? (
            <div className="mt-6 space-y-3">
              {problems.map((problem) => (
                <button
                  key={problem._id}
                  type="button"
                  onClick={() => setSelectedProblemId(problem._id)}
                  className={`w-full rounded-3xl border p-5 text-left transition ${
                    selectedProblemId === problem._id
                      ? "border-violet-300 bg-violet-50 dark:border-violet-500/40 dark:bg-violet-500/10"
                      : "border-slate-200 bg-slate-50 hover:border-violet-200 dark:border-white/10 dark:bg-slate-950"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-base font-semibold text-slate-950 dark:text-slate-50">{problem.title}</div>
                      <div className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">
                        {(problem.tags || []).join(" • ") || "Interview problem"}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${getDifficultyTone(
                          problem.difficulty
                        )}`}
                      >
                        {(problem.difficulty || "easy").toUpperCase()}
                      </span>
                      <span className="text-sm font-medium text-violet-600 dark:text-violet-300">Select</span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{problem.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <ProblemComposer value={customProblem} onChange={setCustomProblem} />
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                <span>The interviewer can write a brand-new question here and launch it immediately.</span>
                <button
                  type="button"
                  onClick={async () => {
                    setError("");
                    if (!customProblem.title.trim()) {
                      setError("Add a title before saving the problem.");
                      return;
                    }
                    const result = await createProblem.mutateAsync(customProblem);
                    setSelectedProblemId(result.problem._id);
                    setMode("library");
                  }}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white dark:bg-violet-600"
                >
                  Save to library
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
          <div className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Session settings
          </div>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-slate-50">
            Create a room and share the invite URL with the candidate.
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
            Candidate Clerk ID is optional. If you leave it empty, the first invited candidate who opens the join link can enter the room.
          </p>

          <div className="mt-6 space-y-5">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Candidate Clerk ID</span>
              <input
                value={candidateClerkId}
                onChange={(event) => setCandidateClerkId(event.target.value)}
                className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 dark:border-white/10 dark:bg-slate-950"
                placeholder="Optional - leave blank to share public invite link"
              />
            </label>

            <label className="grid gap-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Initial language</span>
              <select
                value={initialLanguage}
                onChange={(event) => setInitialLanguage(event.target.value)}
                className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 dark:border-white/10 dark:bg-slate-950"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>
            </label>

            {mode === "custom" ? (
              <label className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={saveProblem}
                  onChange={(event) => setSaveProblem(event.target.checked)}
                />
                Save this custom question to the problem library too
              </label>
            ) : null}

            {selectedProblem ? (
              <div className="rounded-2xl border border-violet-200 bg-violet-50 px-4 py-4 dark:border-violet-500/30 dark:bg-violet-500/10">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Selected problem</div>
                <div className="mt-2 text-lg font-semibold text-slate-950 dark:text-slate-50">{selectedProblem.title}</div>
                <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {(selectedProblem.tags || []).join(" • ") || "Custom interview question"}
                </div>
              </div>
            ) : null}

            {error ? <p className="text-sm text-rose-500">{error}</p> : null}

            <button
              type="button"
              onClick={handleCreateSession}
              disabled={createSession.isPending || createProblem.isPending}
              className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-violet-600 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createSession.isPending || createProblem.isPending ? "Preparing session..." : "Launch interview"}
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
