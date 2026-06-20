import Editor from "@monaco-editor/react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ProblemComposer from "../components/ProblemComposer";
import AppLayout from "../components/layouts/AppLayout";
import { EMPTY_PROBLEM_DRAFT, FALLBACK_PROBLEMS, LANGUAGE_OPTIONS } from "../data/problems";
import { useCreateProblem, useProblems } from "../hooks/useProblems";
import { executeCode, runAgainstTestCases } from "../lib/piston";
import { getDifficultyTone, getEditorStarterCode, parseConstraints } from "../lib/utils";

const DETAIL_TABS = ["description", "editorial", "solutions", "submissions"];
const RESULT_TABS = ["testcase", "result"];

function WorkspaceShell({ children }) {
  return <div className="min-h-screen bg-[#f5f7fb] text-slate-900">{children}</div>;
}

function ProblemPane({ problem, activeTab, setActiveTab }) {
  const constraints = parseConstraints(problem?.constraints);

  return (
    <section className="flex min-h-0 flex-col overflow-hidden border-r border-slate-200 bg-white">
      <div className="flex items-center gap-6 border-b border-slate-200 px-6 py-4 text-sm">
        {DETAIL_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`${
              activeTab === tab ? "font-semibold text-slate-950" : "text-slate-400"
            } capitalize`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        <h1 className="text-[2.2rem] font-semibold tracking-[-0.04em] text-slate-950">{problem?.title}</h1>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${getDifficultyTone(problem?.difficulty)}`}>
            {problem?.difficulty ? problem.difficulty[0].toUpperCase() + problem.difficulty.slice(1) : "Easy"}
          </span>
          {(problem?.tags || []).map((tag) => (
            <span key={tag} className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-7 whitespace-pre-wrap text-[15px] leading-8 text-slate-800">
          {problem?.description || "No description available."}
        </div>

        {(problem?.examples || []).map((example, index) => (
          <div key={`${problem._id}-${index}`} className="mt-10">
            <div className="text-[1.55rem] font-semibold text-slate-950">Example {index + 1}:</div>
            <div className="mt-5 font-mono text-[15px] leading-8 text-slate-900">
              <div>
                <span className="font-semibold">Input:</span> {example.input}
              </div>
              <div>
                <span className="font-semibold">Output:</span> {example.output}
              </div>
              {example.explanation ? (
                <div>
                  <span className="font-semibold">Explanation:</span> {example.explanation}
                </div>
              ) : null}
            </div>
          </div>
        ))}

        {!!constraints.length && (
          <div className="mt-10">
            <div className="text-[1.55rem] font-semibold text-slate-950">Constraints:</div>
            <div className="mt-5 space-y-2 text-[15px] leading-8 text-slate-800">
              {constraints.map((constraint) => (
                <div key={constraint}>{constraint}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function CodePane({
  problem,
  language,
  setLanguage,
  code,
  setCode,
  runResult,
  testSummary,
  isRunning,
  isTesting,
  activeResultTab,
  setActiveResultTab,
  onRunCode,
  onRunAll,
}) {
  return (
    <section className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)_260px] bg-[#fcfdff]">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
        <div className="text-lg font-semibold text-emerald-600">{"</>"} Code</div>
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 outline-none"
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span>•</span>
          <span>Auto</span>
        </div>
      </div>

      <div className="min-h-0 border-b border-slate-200">
        <Editor
          height="100%"
          language={LANGUAGE_OPTIONS.find((option) => option.value === language)?.monaco || "javascript"}
          value={code}
          theme="light"
          onChange={(value) => setCode(value || "")}
          options={{
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 15,
            scrollBeyondLastLine: false,
            roundedSelection: true,
            lineNumbersMinChars: 3,
            padding: { top: 18 },
          }}
        />
      </div>

      <div className="grid min-h-0 grid-rows-[auto_1fr]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-5 text-sm">
            {RESULT_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveResultTab(tab)}
                className={activeResultTab === tab ? "font-semibold text-slate-950" : "text-slate-400"}
              >
                {tab === "testcase" ? "Testcase" : "Test Result"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRunCode}
              disabled={isRunning}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"
            >
              {isRunning ? "Running..." : "Run"}
            </button>
            <button
              type="button"
              onClick={onRunAll}
              disabled={isTesting}
              className="rounded-xl bg-[#34c759] px-4 py-2 text-sm font-semibold text-white"
            >
              {isTesting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>

        <div className="min-h-0 overflow-y-auto px-5 py-4">
          {activeResultTab === "testcase" ? (
            <div className="text-sm text-slate-500">
              {(problem?.examples || []).length ? (
                <div className="space-y-3">
                  {(problem.examples || []).map((example, index) => (
                    <div key={`${example.input}-${index}`} className="rounded-xl bg-slate-50 px-4 py-3 font-mono text-xs text-slate-700">
                      <div>Input: {example.input}</div>
                      <div className="mt-2">Expected: {example.output}</div>
                    </div>
                  ))}
                </div>
              ) : (
                "No testcase preview yet."
              )}
            </div>
          ) : null}

          {activeResultTab === "result" ? (
            <div className="space-y-4 text-sm text-slate-600">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                {runResult?.status || "You must run your code first"}
              </div>

              {runResult?.output ? (
                <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 px-4 py-3 font-mono text-xs text-slate-800">
                  {runResult.output}
                </pre>
              ) : null}

              {runResult?.error ? (
                <pre className="whitespace-pre-wrap rounded-xl bg-rose-50 px-4 py-3 font-mono text-xs text-rose-700">
                  {runResult.error}
                </pre>
              ) : null}

              {testSummary?.results?.length ? (
                <div className="space-y-3">
                  {testSummary.results.map((result, index) => (
                    <div key={result.id} className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
                      <div className="font-semibold text-slate-900">
                        Test {index + 1}: {result.passed ? "Passed" : "Failed"}
                      </div>
                      <div className="mt-2">Expected: {result.expected}</div>
                      <div>Actual: {result.actual || result.error || "No output"}</div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function SolveProblemView({ problem, onBack }) {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("javascript");
  const [drafts, setDrafts] = useState(() => ({
    javascript: getEditorStarterCode(problem, "javascript"),
    python: getEditorStarterCode(problem, "python"),
    java: getEditorStarterCode(problem, "java"),
    cpp: getEditorStarterCode(problem, "cpp"),
    c: getEditorStarterCode(problem, "c"),
  }));
  const [runResult, setRunResult] = useState(null);
  const [testSummary, setTestSummary] = useState(null);
  const [activeDetailTab, setActiveDetailTab] = useState("description");
  const [activeResultTab, setActiveResultTab] = useState("testcase");
  const [isRunning, setIsRunning] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const code = drafts[language] || getEditorStarterCode(problem, language);

  async function handleRunCode() {
    setIsRunning(true);
    setActiveResultTab("result");
    const sampleInput = problem.examples?.[0]?.input || problem.testCases?.[0]?.input || "";
    const result = await executeCode(language, code, sampleInput, problem);
    setRunResult(result);
    setIsRunning(false);
  }

  async function handleRunAll() {
    setIsTesting(true);
    setActiveResultTab("result");
    const result = await runAgainstTestCases(language, code, problem.testCases || [], problem);
    setTestSummary(result);
    setIsTesting(false);
  }

  return (
    <WorkspaceShell>
      <div className="grid h-screen grid-rows-[64px_1fr]">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBack} className="text-2xl text-slate-500">
              ‹
            </button>
            <div className="text-lg font-medium text-slate-900">Problem List</div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600"
            >
              Back
            </button>
            <button type="button" className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-500">
              Run
            </button>
            <button type="button" onClick={handleRunAll} className="rounded-lg bg-[#34c759] px-4 py-2 text-sm font-semibold text-white">
              Submit
            </button>
            <button
              type="button"
              onClick={() => navigate(`/create-session?problem=${problem._id}`)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600"
            >
              Use In Session
            </button>
          </div>
        </div>

        <div className="grid min-h-0 grid-cols-[1.15fr_0.85fr]">
          <ProblemPane problem={problem} activeTab={activeDetailTab} setActiveTab={setActiveDetailTab} />
          <CodePane
            problem={problem}
            language={language}
            setLanguage={setLanguage}
            code={code}
            setCode={(nextCode) => setDrafts((current) => ({ ...current, [language]: nextCode }))}
            runResult={runResult}
            testSummary={testSummary}
            isRunning={isRunning}
            isTesting={isTesting}
            activeResultTab={activeResultTab}
            setActiveResultTab={setActiveResultTab}
            onRunCode={handleRunCode}
            onRunAll={handleRunAll}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}

export default function ProblemEditorPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data } = useProblems();
  const createProblem = useCreateProblem();
  const [draft, setDraft] = useState(EMPTY_PROBLEM_DRAFT);
  const [error, setError] = useState("");

  const problems = useMemo(() => {
    const available = data?.problems || [];
    return available.length ? available : FALLBACK_PROBLEMS;
  }, [data?.problems]);

  const existingProblem = useMemo(() => problems.find((problem) => problem._id === id), [id, problems]);

  async function handleSave() {
    setError("");
    if (!draft.title.trim()) {
      setError("A title is required.");
      return;
    }
    const result = await createProblem.mutateAsync(draft);
    navigate(`/problem/${result.problem._id}`);
  }

  if (existingProblem) {
    return (
      <SolveProblemView
        problem={existingProblem}
        onBack={() => navigate("/problems")}
      />
    );
  }

  return (
    <AppLayout title="New Problem" subtitle="Question authoring" theme={theme} setTheme={setTheme}>
      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
          <ProblemComposer value={draft} onChange={setDraft} />
          {error ? <p className="mt-4 text-sm text-rose-500">{error}</p> : null}
          <button
            type="button"
            onClick={handleSave}
            disabled={createProblem.isPending}
            className="mt-6 inline-flex h-12 items-center rounded-2xl bg-violet-600 px-4 text-sm font-medium text-white"
          >
            {createProblem.isPending ? "Saving..." : "Save problem"}
          </button>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-[#10151d] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
          <div className="text-sm font-medium uppercase tracking-[0.24em] text-zinc-500">Preview</div>
          <div className="mt-4 text-3xl font-semibold text-white">{draft.title || "Untitled problem"}</div>
          <div className="mt-3 w-fit rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            {(draft.difficulty || "easy").toUpperCase()}
          </div>
          <p className="mt-6 whitespace-pre-wrap text-sm leading-8 text-zinc-300">
            {draft.description || "Problem description preview will appear here."}
          </p>
        </section>
      </div>
    </AppLayout>
  );
}
