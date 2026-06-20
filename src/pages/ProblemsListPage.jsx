import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout";
import { FALLBACK_PROBLEMS } from "../data/problems";
import { useProblems } from "../hooks/useProblems";
import { getDifficultyTone } from "../lib/utils";

function formatDifficulty(difficulty = "") {
  const value = difficulty.toLowerCase();
  if (value === "easy") return "Easy";
  if (value === "medium") return "Medium";
  if (value === "hard") return "Hard";
  return "Problem";
}

function ProblemRow({ problem, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(problem._id)}
      className="flex w-full items-center justify-between rounded-[1.5rem] border border-blue-300/20 bg-blue-10 px-6 py-5 text-left shadow-[0_18px_50px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:border-blue-400/60"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Icon */}
          <div className="rounded-2xl bg-blue-400/10 p-3 text-blue-300">
            &lt;/&gt;
          </div>

          {/* Title + Tags */}
          <div>
            <div className="text-2xl font-semibold text-blue-50">
              {problem.title}
            </div>
            <div className="mt-1 text-sm text-blue-200">
              {(problem.tags || []).join(" • ") || "Interview problem"}
            </div>
          </div>

          {/* Difficulty */}
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getDifficultyTone(
              problem.difficulty
            )}`}
          >
            {formatDifficulty(problem.difficulty)}
          </span>
        </div>

        {/* Description */}
        <p className="mt-4 max-w-4xl text-sm leading-7 text-blue-200">
          {problem.description}
        </p>
      </div>

      {/* Solve Button */}
      <div className="ml-6 shrink-0 text-sm font-semibold text-blue-300">
        Solve
      </div>
    </button>
  );
}

export default function ProblemsListPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const { data } = useProblems();
  const [search, setSearch] = useState("");

  const problems = useMemo(() => {
    const available = data?.problems || [];
    return available.length ? available : FALLBACK_PROBLEMS;
  }, [data?.problems]);

  const filteredProblems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return problems;

    return problems.filter((problem) =>
      [problem.title, problem.description, ...(problem.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [problems, search]);

  return (
    <AppLayout
      title="Problems"
      subtitle="Shared question library"
      actionLabel="New Problem"
      actionTo="/problems/new"
      theme={theme}
      setTheme={setTheme}
    >
      <section className="rounded-[2rem] border border-blue-400/20 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.25)]">
        
        <div className="mx-auto max-w-6xl">
          
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            
            <div>
              <div className="text-sm font-medium uppercase tracking-[0.25em] text-blue-300">
                Practice arena
              </div>

              <h2 className="mt-3 text-4xl font-semibold text-blue-50">
                Practice Problems
              </h2>

              <p className="mt-3 text-base text-blue-200">
                Sharpen your coding skills with curated problems and interviewer-created questions.
              </p>
            </div>

            {/* Search */}
            <div className="w-full md:w-80">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search problems..."
                className="h-12 w-full rounded-2xl border border-blue-400/20 bg-blue-900 px-4 text-sm text-blue-100 placeholder-blue-300 outline-none focus:border-blue-400"
              />
            </div>
          </div>

          {/* Problem List */}
          <div className="mt-8 space-y-5">
            {filteredProblems.length ? (
              filteredProblems.map((problem) => (
                <ProblemRow
                  key={problem._id}
                  problem={problem}
                  onOpen={(problemId) =>
                    navigate(`/problem/${problemId}`)
                  }
                />
              ))
            ) : (
              <div className="rounded-[1.75rem] border border-blue-400/20 bg-blue-900 px-6 py-10 text-center text-blue-200">
                No matching problems yet. Create a new one and it will appear here immediately.
              </div>
            )}
          </div>

        </div>
      </section>
    </AppLayout>
  );
}