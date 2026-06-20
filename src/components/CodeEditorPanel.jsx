import Editor from "@monaco-editor/react";
import { LANGUAGE_OPTIONS } from "../data/problems";

export default function CodeEditorPanel({
  language,
  code,
  theme,
  onLanguageChange,
  onCodeChange,
  onRunCode,
  onRunTests,
  isRunning,
  isTesting,
  isConnected,
}) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 dark:border-white/10">
        <div className="flex items-center gap-3">
          <span className="rounded-[18px] bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
            {isConnected ? "Live sync" : "Saved sync"}
          </span>
          <select
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
            className="h-9 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none ring-0 dark:border-white/10 dark:bg-slate-950"
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRunTests}
            disabled={isTesting}
            className="inline-flex h-9 items-center rounded-2xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
          >
            {isTesting ? "Running tests..." : "Run all"}
          </button>
          <button
            type="button"
            onClick={onRunCode}
            disabled={isRunning}
            className="inline-flex h-9 items-center rounded-2xl bg-violet-600 px-4 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRunning ? "Running..." : "Run"}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language={LANGUAGE_OPTIONS.find((option) => option.value === language)?.monaco || "javascript"}
          value={code}
          theme={theme === "light" ? "light" : "vs-dark"}
          onChange={(value) => onCodeChange(value || "")}
          options={{
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 14,
            smoothScrolling: true,
            padding: { top: 20 },
            scrollBeyondLastLine: false,
          }}
        />
      </div>
    </div>
  );
}
