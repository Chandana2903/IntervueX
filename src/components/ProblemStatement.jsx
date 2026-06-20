import { getDifficultyTone, parseConstraints } from "../lib/utils";

export default function ProblemStatement({ problem }) {
  const constraints = parseConstraints(problem?.constraints);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-4 py-4 dark:border-white/10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[1.65rem] font-semibold tracking-[-0.04em] text-slate-950 dark:text-slate-50">
              {problem?.title || "Problem"}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${getDifficultyTone(
                  problem?.difficulty
                )}`}
              >
                {(problem?.difficulty || "easy").toUpperCase()}
              </span>
              {(problem?.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 scroll-smooth overscroll-contain">
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Description
          </h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-300">
            {problem?.description || "No problem description yet."}
          </p>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Input format</h3>
            <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-slate-600 dark:text-slate-300">
              {problem?.inputFormat || "Define the input format."}
            </pre>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Output format</h3>
            <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-slate-600 dark:text-slate-300">
              {problem?.outputFormat || "Define the output format."}
            </pre>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Examples
          </h2>
          <div className="mt-3 space-y-3">
            {(problem?.examples || []).map((example, index) => (
              <div key={`${example.input}-${index}`} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Example {index + 1}
                </div>
                <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-slate-50 p-3 font-mono text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  Input
                  {"\n"}
                  {example.input}
                  {"\n\n"}
                  Output
                  {"\n"}
                  {example.output}
                  {example.explanation ? `\n\nExplanation\n${example.explanation}` : ""}
                </pre>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Constraints
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {constraints.map((constraint) => (
              <li key={constraint} className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-950">
                {constraint}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
