import { cn } from "../lib/utils";

function ResultLine({ label, value, tone }) {
  return (
    <div className={cn("rounded-[18px] px-4 py-3 text-sm", tone)}>
      <div className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">{label}</div>
      <pre className="mt-2 whitespace-pre-wrap font-mono text-xs leading-6">{value || "No output"}</pre>
    </div>
  );
}

function StatPill({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300",
    green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    rose: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
    violet: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  };

  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", tones[tone])}>{children}</span>;
}

export default function OutputPanel({ runResult, testSummary, runStage, isRunning, isTesting }) {
  const passedCount = testSummary?.passedCount ?? 0;
  const totalCount = testSummary?.totalCount ?? testSummary?.results?.length ?? 0;
  const failedCount = Math.max(0, totalCount - passedCount);
  const hasError = Boolean(runResult?.error);

  const statusTone =
    runStage === "Completed"
      ? hasError
        ? "rose"
        : "green"
      : runStage
        ? "violet"
        : "slate";

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">Output</div>
          <StatPill tone={statusTone}>
            <span className="inline-flex items-center gap-1.5">
              {(isRunning || isTesting) && runStage ? (
                <span className="inline-flex h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
              ) : null}
              {runStage || (isTesting ? "Executing Test Cases" : isRunning ? "Running" : "Completed")}
            </span>
          </StatPill>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <StatPill tone={passedCount ? "green" : "slate"}>Passed: {passedCount}</StatPill>
          <StatPill tone={failedCount ? "rose" : "slate"}>Failed: {failedCount}</StatPill>
          <StatPill tone="slate">
            Runtime: {runResult?.executionTime == null ? "N/A" : `${Number(runResult.executionTime).toFixed(2)}s`}
          </StatPill>
          <StatPill tone="slate">Memory: {runResult?.memory ?? "N/A"}</StatPill>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden p-4">
        <div className="flex min-h-0 h-full flex-col gap-3">
          <ResultLine
            label="Status"
            value={runStage || (hasError ? "Execution finished with an error." : "Ready to run code")}
            tone="bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-200"
          />

          <ResultLine
            label="Stdout"
            value={runResult?.output || "Run code to see output here."}
            tone="bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-300"
          />

          {hasError ? (
            <pre className="rounded-[18px] bg-rose-50 p-4 font-mono text-xs leading-6 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
              {runResult.error}
            </pre>
          ) : null}

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-slate-200 dark:border-white/10">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
              <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">Test Cases</div>
              <StatPill tone={totalCount ? "violet" : "slate"}>
                {passedCount}/{totalCount || 0} passed
              </StatPill>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 scroll-smooth overscroll-contain">
              {testSummary?.results?.length ? (
                <div className="space-y-3">
                  {testSummary.results.map((result, index) => (
                    <div
                      key={result.id}
                      className="rounded-[18px] border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                          Test Case {index + 1} {result.isHidden ? "(Hidden)" : "(Visible)"}
                        </div>
                        <StatPill tone={result.passed ? "green" : "rose"}>
                          {result.passed ? "Passed" : "Failed"}
                        </StatPill>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-[14px] bg-slate-50 p-3 text-xs leading-5 text-slate-700 dark:bg-white/5 dark:text-slate-300">
                          <div className="mb-1 font-semibold text-slate-500 dark:text-slate-400">Input</div>
                          <pre className="whitespace-pre-wrap font-mono">{result.input || "N/A"}</pre>
                        </div>
                        <div className="rounded-[14px] bg-slate-50 p-3 text-xs leading-5 text-slate-700 dark:bg-white/5 dark:text-slate-300">
                          <div className="mb-1 font-semibold text-slate-500 dark:text-slate-400">Expected Output</div>
                          <pre className="whitespace-pre-wrap font-mono">{result.expected || "N/A"}</pre>
                        </div>
                        <div className="rounded-[14px] bg-slate-50 p-3 text-xs leading-5 text-slate-700 dark:bg-white/5 dark:text-slate-300 sm:col-span-2">
                          <div className="mb-1 font-semibold text-slate-500 dark:text-slate-400">Actual Output</div>
                          <pre className="whitespace-pre-wrap font-mono">{result.actual || result.error || "No output"}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[18px] bg-slate-50 px-4 py-6 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                  Run all test cases to inspect verdicts.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
