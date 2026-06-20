import { EMPTY_PROBLEM_DRAFT } from "../data/problems";

function updateList(items, index, field, value) {
  return items.map((item, currentIndex) =>
    currentIndex === index ? { ...item, [field]: value } : item
  );
}

export default function ProblemComposer({ value, onChange }) {
  const draft = {
    ...EMPTY_PROBLEM_DRAFT,
    ...(value || {}),
    examples: Array.isArray(value?.examples) ? value.examples : EMPTY_PROBLEM_DRAFT.examples,
    testCases: Array.isArray(value?.testCases) ? value.testCases : EMPTY_PROBLEM_DRAFT.testCases,
    tags: Array.isArray(value?.tags) ? value.tags : EMPTY_PROBLEM_DRAFT.tags,
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Title</span>
          <input
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
            className="h-11 rounded-2xl border border-slate-200 bg-white px-4 dark:border-white/10 dark:bg-slate-950"
            placeholder="Graph shortest path"
          />
        </label>
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Difficulty</span>
          <select
            value={draft.difficulty}
            onChange={(event) => onChange({ ...draft, difficulty: event.target.value })}
            className="h-11 rounded-2xl border border-slate-200 bg-white px-4 dark:border-white/10 dark:bg-slate-950"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-200">Description</span>
        <textarea
          rows="5"
          value={draft.description}
          onChange={(event) => onChange({ ...draft, description: event.target.value })}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950"
          placeholder="Describe the task, the expected behavior, and edge cases."
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Input format</span>
          <textarea
            rows="4"
            value={draft.inputFormat}
            onChange={(event) => onChange({ ...draft, inputFormat: event.target.value })}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950"
          />
        </label>
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Output format</span>
          <textarea
            rows="4"
            value={draft.outputFormat}
            onChange={(event) => onChange({ ...draft, outputFormat: event.target.value })}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950"
          />
        </label>
      </div>

      <label className="grid gap-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-200">Constraints</span>
        <textarea
          rows="4"
          value={draft.constraints}
          onChange={(event) => onChange({ ...draft, constraints: event.target.value })}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950"
          placeholder="One per line"
        />
      </label>

      <div className="space-y-4 rounded-3xl border border-slate-200 p-4 dark:border-white/10">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100">Examples</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Add candidate-facing examples.
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                examples: [...draft.examples, { input: "", output: "", explanation: "" }],
              })
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-white/10"
          >
            Add example
          </button>
        </div>

        {draft.examples.map((example, index) => (
          <div key={`example-${index}`} className="grid gap-3 md:grid-cols-3">
            <textarea
              rows="3"
              value={example.input}
              onChange={(event) =>
                onChange({ ...draft, examples: updateList(draft.examples, index, "input", event.target.value) })
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950"
              placeholder="Input"
            />
            <textarea
              rows="3"
              value={example.output}
              onChange={(event) =>
                onChange({ ...draft, examples: updateList(draft.examples, index, "output", event.target.value) })
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950"
              placeholder="Output"
            />
            <textarea
              rows="3"
              value={example.explanation}
              onChange={(event) =>
                onChange({
                  ...draft,
                  examples: updateList(draft.examples, index, "explanation", event.target.value),
                })
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950"
              placeholder="Explanation"
            />
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-3xl border border-slate-200 p-4 dark:border-white/10">
        <div>
          <div className="font-semibold text-slate-900 dark:text-slate-100">Test cases</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            These inputs are used by Judge0 when the interviewer runs all test cases.
          </div>
        </div>

        {draft.testCases.map((testCase, index) => (
          <div key={`testcase-${index}`} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
            <textarea
              rows="3"
              value={testCase.input}
              onChange={(event) =>
                onChange({ ...draft, testCases: updateList(draft.testCases, index, "input", event.target.value) })
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950"
              placeholder="stdin input"
            />
            <textarea
              rows="3"
              value={testCase.output}
              onChange={(event) =>
                onChange({ ...draft, testCases: updateList(draft.testCases, index, "output", event.target.value) })
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950"
              placeholder="expected stdout"
            />
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={Boolean(testCase.isHidden)}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    testCases: updateList(draft.testCases, index, "isHidden", event.target.checked),
                  })
                }
              />
              Hidden
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
