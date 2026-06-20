import { FALLBACK_PROBLEMS, LANGUAGE_OPTIONS } from "../data/problems";

const RELATIVE_TIME = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function cn(...values) {
  return values.filter(Boolean).join(" ");
}

export function getDifficultyTone(difficulty = "") {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30";
    case "medium":
      return "bg-amber-100 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30";
    case "hard":
      return "bg-rose-100 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30";
  }
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) {
    return "Just now";
  }

  const date = new Date(dateInput);
  const diff = date.getTime() - Date.now();
  const minutes = Math.round(diff / 60000);

  if (Math.abs(minutes) < 60) {
    return RELATIVE_TIME.format(minutes, "minute");
  }

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return RELATIVE_TIME.format(hours, "hour");
  }

  const days = Math.round(hours / 24);
  return RELATIVE_TIME.format(days, "day");
}

export function buildJoinUrl(sessionId, joinCode = "") {
  const current = typeof window !== "undefined" ? window.location.origin : "";
  const search = joinCode ? `?code=${joinCode}` : "";
  return `${current}/session/${sessionId}${search}`;
}

export function slugify(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createProblemId(title = "custom-problem") {
  return `${slugify(title) || "custom-problem"}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createSessionId() {
  return `session-${Math.random().toString(36).slice(2, 10)}`;
}

export function createJoinCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function getLanguageOption(language) {
  return LANGUAGE_OPTIONS.find((item) => item.value === language) || LANGUAGE_OPTIONS[0];
}

export function getProblemTitle(session) {
  return session?.problemId?.title || session?.customProblem?.title || "Live Interview Session";
}

export function getProblemDifficulty(session) {
  return session?.problemId?.difficulty || session?.customProblem?.difficulty || "easy";
}

export function getProblemFromSession(session, availableProblems = []) {
  if (session?.problemId?.title) {
    const matchedProblem =
      availableProblems.find((problem) => {
        const sessionId = String(session.problemId._id || session.problemId.id || "").toLowerCase();
        const sessionTitle = String(session.problemId.title || "").trim().toLowerCase();
        const problemId = String(problem?._id || "").toLowerCase();
        const problemTitle = String(problem?.title || "").trim().toLowerCase();
        return (sessionId && problemId === sessionId) || (sessionTitle && problemTitle === sessionTitle);
      }) || null;

    return normalizeProblem({
      ...(matchedProblem || {}),
      ...session.problemId,
      _id: session.problemId._id || matchedProblem?._id,
      title: session.problemId.title || matchedProblem?.title,
      difficulty: session.problemId.difficulty || matchedProblem?.difficulty,
      description: session.problemId.description || matchedProblem?.description,
      inputFormat: session.problemId.inputFormat || matchedProblem?.inputFormat,
      outputFormat: session.problemId.outputFormat || matchedProblem?.outputFormat,
      constraints: session.problemId.constraints || matchedProblem?.constraints,
      examples: session.problemId.examples || matchedProblem?.examples,
      testCases: session.problemId.testCases || matchedProblem?.testCases,
      starterCode: session.problemId.starterCode || matchedProblem?.starterCode,
      tags: session.problemId.tags || matchedProblem?.tags,
    });
  }

  if (session?.customProblem?.title) {
    return normalizeProblem({
      _id: session._id,
      ...session.customProblem,
      isCustom: true,
    });
  }

  return availableProblems[0] || FALLBACK_PROBLEMS[0];
}

export function getParticipantCount(session) {
  return session?.participantId ? 2 : 1;
}

export function normalizeProblem(problem) {
  return {
    _id: problem._id || createProblemId(problem.title),
    title: problem.title || "Untitled Problem",
    difficulty: (problem.difficulty || "easy").toLowerCase(),
    description: problem.description || "",
    inputFormat: problem.inputFormat || "",
    outputFormat: problem.outputFormat || "",
    constraints: problem.constraints || "",
    examples: Array.isArray(problem.examples) ? problem.examples : [],
    testCases: Array.isArray(problem.testCases) ? problem.testCases : [],
    starterCode: problem.starterCode || {},
    tags: Array.isArray(problem.tags) ? problem.tags : [],
    isCustom: Boolean(problem.isCustom),
    createdAt: problem.createdAt || null,
  };
}

export function normalizeSession(session) {
  return {
    ...session,
    interviewer: session.interviewerId || session.host || null,
    participant: session.participantId || session.participant || null,
    problemTitle: getProblemTitle(session),
    difficulty: getProblemDifficulty(session),
    participantCount: getParticipantCount(session),
  };
}

export function getInitialCode(problem, language) {
  return (
    problem?.starterCode?.[language] ||
    FALLBACK_PROBLEMS[0].starterCode?.[language] ||
    ""
  );
}

function toFunctionName(title = "") {
  const base = title
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!base.length) {
    return "solve";
  }

  return base
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toLowerCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join("");
}

function genericStarterCode(problem, language) {
  const functionName = toFunctionName(problem?.title || "solve");
  const isCustomProblem = Boolean(problem?.isCustom) || !problem?.starterCode?.[language];

  if (isCustomProblem) {
    switch (language) {
      case "python":
        return `import sys\n\ninput_data = sys.stdin.read().strip()\n\n# Write your solution here\nprint(input_data)\n`;
      case "java":
        return `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));\n    String inputData = reader.readLine();\n\n    // Write your solution here\n    System.out.println(inputData == null ? "" : inputData);\n  }\n}\n`;
      case "cpp":
        return `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  string inputData;\n  getline(cin, inputData);\n\n  // Write your solution here\n  cout << inputData << "\\n";\n  return 0;\n}\n`;
      case "c":
        return `#include <stdio.h>\n\nint main() {\n  char inputData[100000];\n  if (!fgets(inputData, sizeof(inputData), stdin)) {\n    return 0;\n  }\n\n  /* Write your solution here */\n  printf("%s", inputData);\n  return 0;\n}\n`;
      case "javascript":
      default:
        return `const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n\n// Write your solution here\nconsole.log(input);\n`;
    }
  }

  switch (language) {
    case "python":
      return `def ${functionName}(input_data):\n    # Write your solution here\n    pass\n`;
    case "java":
      return `class Solution {\n  public void ${functionName}(String inputData) {\n    // Write your solution here\n  }\n}\n`;
    case "cpp":
      return `#include <bits/stdc++.h>\nusing namespace std;\n\nvoid ${functionName}(const string& inputData) {\n  // Write your solution here\n}\n`;
    case "c":
      return `#include <stdio.h>\n\nvoid ${functionName}(const char* inputData) {\n  /* Write your solution here */\n}\n`;
    case "javascript":
    default:
      return `function ${functionName}(input) {\n  // Write your solution here\n}\n`;
  }
}

const EDITOR_STARTER_CODE = {
  "fallback-two-sum": {
    javascript: `function twoSum(nums, target) {\n  // Write your solution here\n}\n\nexport default twoSum;\n`,
    python: `def two_sum(nums, target):\n    # Write your solution here\n    pass\n`,
    java: `class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    // Write your solution here\n    return new int[]{};\n  }\n}\n`,
    cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n  vector<int> twoSum(vector<int>& nums, int target) {\n    // Write your solution here\n    return {};\n  }\n};\n`,
    c: `#include <stdlib.h>\n\nint* twoSum(int* nums, int numsSize, int target, int* returnSize) {\n  // Write your solution here\n  *returnSize = 0;\n  return NULL;\n}\n`,
  },
  "fallback-reverse-string": {
    javascript: `function reverseString(s) {\n  // Write your solution here\n}\n\nexport default reverseString;\n`,
    python: `def reverse_string(s):\n    # Write your solution here\n    pass\n`,
    java: `class Solution {\n  public String reverseString(String s) {\n    // Write your solution here\n    return "";\n  }\n}\n`,
    cpp: `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n  string reverseString(string s) {\n    // Write your solution here\n    return "";\n  }\n};\n`,
    c: `#include <string.h>\n\nchar* reverseString(char* s) {\n  // Write your solution here\n  return s;\n}\n`,
  },
  "fallback-valid-parentheses": {
    javascript: `function isValid(s) {\n  // Write your solution here\n}\n\nexport default isValid;\n`,
    python: `def is_valid(s):\n    # Write your solution here\n    pass\n`,
    java: `class Solution {\n  public boolean isValid(String s) {\n    // Write your solution here\n    return false;\n  }\n}\n`,
    cpp: `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n  bool isValid(string s) {\n    // Write your solution here\n    return false;\n  }\n};\n`,
    c: `#include <stdbool.h>\n\nbool isValid(char* s) {\n  // Write your solution here\n  return false;\n}\n`,
  },
  "fallback-merge-sorted-array": {
    javascript: `function mergeSortedArrays(nums1, nums2) {\n  // Write your solution here\n}\n\nexport default mergeSortedArrays;\n`,
    python: `def merge_sorted_arrays(nums1, nums2):\n    # Write your solution here\n    pass\n`,
    java: `import java.util.*;\n\nclass Solution {\n  public List<Integer> mergeSortedArrays(int[] nums1, int[] nums2) {\n    // Write your solution here\n    return new ArrayList<>();\n  }\n}\n`,
    cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n  vector<int> mergeSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n    // Write your solution here\n    return {};\n  }\n};\n`,
    c: `#include <stdlib.h>\n\nint* mergeSortedArrays(int* nums1, int nums1Size, int* nums2, int nums2Size, int* returnSize) {\n  // Write your solution here\n  *returnSize = 0;\n  return NULL;\n}\n`,
  },
  "fallback-maximum-subarray": {
    javascript: `function maxSubArray(nums) {\n  // Write your solution here\n}\n\nexport default maxSubArray;\n`,
    python: `def max_sub_array(nums):\n    # Write your solution here\n    pass\n`,
    java: `class Solution {\n  public int maxSubArray(int[] nums) {\n    // Write your solution here\n    return 0;\n  }\n}\n`,
    cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n  int maxSubArray(vector<int>& nums) {\n    // Write your solution here\n    return 0;\n  }\n};\n`,
    c: `int maxSubArray(int* nums, int numsSize) {\n  // Write your solution here\n  return 0;\n}\n`,
  },
};

export function getEditorStarterCode(problem, language) {
  return EDITOR_STARTER_CODE[problem?._id]?.[language] || genericStarterCode(problem, language);
}

export function parseConstraints(constraints = "") {
  if (Array.isArray(constraints)) {
    return constraints.filter(Boolean);
  }

  return constraints
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function copyToClipboard(value) {
  if (typeof window === "undefined" || !value) {
    return false;
  }

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const successful = document.execCommand("copy");
    document.body.removeChild(textarea);
    return successful;
  } catch {
    return false;
  }
}

export function mergeProblems(...groups) {
  const seen = new Set();
  return groups
    .flat()
    .map(normalizeProblem)
    .filter((problem) => {
      const key = slugify(problem.title);
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}
