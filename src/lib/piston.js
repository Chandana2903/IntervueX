import axiosInstance, { shouldUseRemoteApi } from "./axios";
import { getLanguageOption } from "./utils";

const JUDGE0_API = "https://ce.judge0.com";
const REQUEST_TIMEOUT = 20000;

function createAbortSignal() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timeoutId),
  };
}

function normalizeOutput(value) {
  return (value || "").replace(/\r\n/g, "\n").trim();
}

function buildJavaScriptHarness(problemId, sourceCode) {
  switch (problemId) {
    case "fallback-two-sum":
      return `${sourceCode}

const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\\n");
const nums = (lines[0] || "").trim().split(/\\s+/).filter(Boolean).map(Number);
const target = Number(lines[1] || 0);
const result = twoSum(nums, target);
console.log(Array.isArray(result) ? result.join(" ") : result);
`;
    case "fallback-reverse-string":
      return `${sourceCode}

const fs = require("fs");
const value = fs.readFileSync(0, "utf8").trim();
console.log(reverseString(value));
`;
    case "fallback-valid-parentheses":
      return `${sourceCode}

const fs = require("fs");
const value = fs.readFileSync(0, "utf8").trim();
console.log(String(isValid(value)));
`;
    case "fallback-merge-sorted-array":
      return `${sourceCode}

const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\\n");
const nums1 = (lines[0] || "").trim().split(/\\s+/).filter(Boolean).map(Number);
const nums2 = (lines[1] || "").trim().split(/\\s+/).filter(Boolean).map(Number);
const result = mergeSortedArrays(nums1, nums2);
console.log(Array.isArray(result) ? result.join(" ") : result);
`;
    case "fallback-maximum-subarray":
      return `${sourceCode}

const fs = require("fs");
const nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean).map(Number);
console.log(maxSubArray(nums));
`;
    default:
      return sourceCode;
  }
}

function buildProblemHarness(problem, language, sourceCode) {
  const problemId = problem?._id;
  if (!problemId) {
    return sourceCode;
  }

  if (language === "javascript") {
    return buildJavaScriptHarness(problemId, sourceCode.replace(/\nexport default .*?;?\s*$/m, ""));
  }

  const wrappers = {
    "fallback-two-sum": {
      python: `\n\nif __name__ == "__main__":\n    import sys\n    lines = sys.stdin.read().strip().splitlines()\n    nums = list(map(int, lines[0].split())) if lines else []\n    target = int(lines[1]) if len(lines) > 1 else 0\n    result = two_sum(nums, target)\n    print(" ".join(map(str, result)))\n`,
      java: `\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(System.in));\n    String first = reader.readLine();\n    String second = reader.readLine();\n    int[] nums = parseNumbers(first);\n    int target = second == null || second.trim().isEmpty() ? 0 : Integer.parseInt(second.trim());\n    int[] result = new Solution().twoSum(nums, target);\n    if (result == null || result.length == 0) {\n      System.out.println();\n      return;\n    }\n    System.out.println(result[0] + " " + result[1]);\n  }\n\n  private static int[] parseNumbers(String line) {\n    if (line == null || line.trim().isEmpty()) {\n      return new int[0];\n    }\n    String[] parts = line.trim().split("\\\\s+");\n    int[] values = new int[parts.length];\n    for (int index = 0; index < parts.length; index++) {\n      values[index] = Integer.parseInt(parts[index]);\n    }\n    return values;\n  }\n}\n`,
      cpp: `\n\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  string first;\n  string second;\n  getline(cin, first);\n  getline(cin, second);\n  stringstream stream(first);\n  vector<int> nums;\n  int value;\n  while (stream >> value) nums.push_back(value);\n  int target = second.empty() ? 0 : stoi(second);\n  vector<int> result = twoSum(nums, target);\n  for (size_t index = 0; index < result.size(); index++) {\n    if (index) cout << ' ';\n    cout << result[index];\n  }\n  cout << '\\n';\n  return 0;\n}\n`,
      c: `\n\n#include <string.h>\n\nint main() {\n  int nums[100000];\n  int count = 0;\n  char line[1000000];\n  if (fgets(line, sizeof(line), stdin)) {\n    char *token = strtok(line, " \\t\\r\\n");\n    while (token) {\n      nums[count++] = atoi(token);\n      token = strtok(NULL, " \\t\\r\\n");\n    }\n  }\n  int target = 0;\n  scanf("%d", &target);\n  int returnSize = 0;\n  int *result = twoSum(nums, count, target, &returnSize);\n  for (int index = 0; index < returnSize; index++) {\n    if (index) printf(" ");\n    printf("%d", result[index]);\n  }\n  printf("\\n");\n  return 0;\n}\n`,
    },
    "fallback-reverse-string": {
      python: `\n\nif __name__ == "__main__":\n    import sys\n    text = sys.stdin.read().strip()\n    print(reverse_string(text))\n`,
      java: `\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(System.in));\n    String text = reader.readLine();\n    System.out.println(new Solution().reverseString(text == null ? "" : text));\n  }\n}\n`,
      cpp: `\n\nint main() {\n  string text;\n  getline(cin, text);\n  cout << reverseString(text) << '\\n';\n  return 0;\n}\n`,
      c: `\n\nint main() {\n  char text[100005];\n  if (!fgets(text, sizeof(text), stdin)) {\n    return 0;\n  }\n  int length = strlen(text);\n  if (length > 0 && text[length - 1] == '\\n') {\n    text[length - 1] = '\\0';\n  }\n  printf("%s\\n", reverseString(text));\n  return 0;\n}\n`,
    },
    "fallback-valid-parentheses": {
      python: `\n\nif __name__ == "__main__":\n    import sys\n    text = sys.stdin.read().strip()\n    print(str(is_valid(text)).lower())\n`,
      java: `\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(System.in));\n    String text = reader.readLine();\n    System.out.println(new Solution().isValid(text == null ? "" : text));\n  }\n}\n`,
      cpp: `\n\nint main() {\n  string text;\n  cin >> text;\n  cout << (isValid(text) ? "true" : "false") << '\\n';\n  return 0;\n}\n`,
      c: `\n\nint main() {\n  char text[10005];\n  scanf("%10000s", text);\n  printf("%s\\n", isValid(text) ? "true" : "false");\n  return 0;\n}\n`,
    },
    "fallback-merge-sorted-array": {
      python: `\n\nif __name__ == "__main__":\n    import sys\n    lines = sys.stdin.read().strip().splitlines()\n    left = list(map(int, lines[0].split())) if lines else []\n    right = list(map(int, lines[1].split())) if len(lines) > 1 else []\n    result = merge_sorted_arrays(left, right)\n    print(" ".join(map(str, result)))\n`,
      java: `\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(System.in));\n    int[] left = parseNumbers(reader.readLine());\n    int[] right = parseNumbers(reader.readLine());\n    java.util.List<Integer> result = new Solution().mergeSortedArrays(left, right);\n    StringBuilder builder = new StringBuilder();\n    for (int index = 0; index < result.size(); index++) {\n      if (index > 0) builder.append(' ');\n      builder.append(result.get(index));\n    }\n    System.out.println(builder);\n  }\n\n  private static int[] parseNumbers(String line) {\n    if (line == null || line.trim().isEmpty()) {\n      return new int[0];\n    }\n    String[] parts = line.trim().split("\\\\s+");\n    int[] values = new int[parts.length];\n    for (int index = 0; index < parts.length; index++) {\n      values[index] = Integer.parseInt(parts[index]);\n    }\n    return values;\n  }\n}\n`,
      cpp: `\n\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  string leftLine;\n  string rightLine;\n  getline(cin, leftLine);\n  getline(cin, rightLine);\n  stringstream leftStream(leftLine);\n  stringstream rightStream(rightLine);\n  vector<int> left;\n  vector<int> right;\n  int value;\n  while (leftStream >> value) left.push_back(value);\n  while (rightStream >> value) right.push_back(value);\n  vector<int> result = mergeSortedArrays(left, right);\n  for (size_t index = 0; index < result.size(); index++) {\n    if (index) cout << ' ';\n    cout << result[index];\n  }\n  cout << '\\n';\n  return 0;\n}\n`,
      c: `\n\nint main() {\n  int left[100000];\n  int right[100000];\n  int leftCount = 0;\n  int rightCount = 0;\n  int value;\n  while (scanf("%d", &value) == 1) {\n    left[leftCount++] = value;\n    if (getchar() == '\\n') break;\n  }\n  while (scanf("%d", &value) == 1) {\n    right[rightCount++] = value;\n    if (getchar() == '\\n') break;\n  }\n  int returnSize = 0;\n  int *result = mergeSortedArrays(left, leftCount, right, rightCount, &returnSize);\n  for (int index = 0; index < returnSize; index++) {\n    if (index) printf(" ");\n    printf("%d", result[index]);\n  }\n  printf("\\n");\n  return 0;\n}\n`,
    },
    "fallback-maximum-subarray": {
      python: `\n\nif __name__ == "__main__":\n    import sys\n    nums = list(map(int, sys.stdin.read().strip().split()))\n    print(max_sub_array(nums))\n`,
      java: `\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(System.in));\n    String line = reader.readLine();\n    int[] nums = parseNumbers(line);\n    System.out.println(new Solution().maxSubArray(nums));\n  }\n\n  private static int[] parseNumbers(String line) {\n    if (line == null || line.trim().isEmpty()) {\n      return new int[0];\n    }\n    String[] parts = line.trim().split("\\\\s+");\n    int[] values = new int[parts.length];\n    for (int index = 0; index < parts.length; index++) {\n      values[index] = Integer.parseInt(parts[index]);\n    }\n    return values;\n  }\n}\n`,
      cpp: `\n\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  string line;\n  getline(cin, line);\n  stringstream stream(line);\n  vector<int> nums;\n  int value;\n  while (stream >> value) nums.push_back(value);\n  cout << maxSubArray(nums) << '\\n';\n  return 0;\n}\n`,
      c: `\n\nint main() {\n  int nums[100000];\n  int count = 0;\n  while (scanf("%d", &nums[count]) == 1) {\n    count++;\n  }\n  printf("%d\\n", maxSubArray(nums, count));\n  return 0;\n}\n`,
    },
  };

  const wrapper = wrappers[problemId]?.[language];
  return wrapper ? `${sourceCode}${wrapper}` : sourceCode;
}

function prepareSource(problem, language, sourceCode) {
  return buildProblemHarness(problem, language, sourceCode);
}

export async function executeCode(language, sourceCode, stdin = "", problem = null) {
  const option = getLanguageOption(language);
  const { signal, clear } = createAbortSignal();

  try {
    if (shouldUseRemoteApi) {
      try {
        const response = await axiosInstance.post("/code/run", {
          language,
          source_code: prepareSource(problem, language, sourceCode),
          stdin,
        });

        return {
          success: !response.data?.error,
          output: response.data?.output || "",
          error: response.data?.error || "",
          status: response.data?.status || "Completed",
          executionTime: response.data?.executionTime ?? null,
          memory: null,
        };
      } catch {
        // Fall back to direct execution when the local backend route is unavailable.
      }
    }

    const response = await fetch(`${JUDGE0_API}/submissions?base64_encoded=false&wait=true`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
      body: JSON.stringify({
        language_id: option.judge0Id,
        source_code: prepareSource(problem, language, sourceCode),
        stdin,
      }),
    });

    if (!response.ok) {
      throw new Error(`Judge0 request failed with status ${response.status}`);
    }

    const result = await response.json();
    const stdout = normalizeOutput(result.stdout);
    const stderr = normalizeOutput(result.stderr);
    const compileOutput = normalizeOutput(result.compile_output);
    const error = stderr || compileOutput || "";

    return {
      success: !error,
      output: stdout,
      error,
      status: result.status?.description || "Completed",
      executionTime: result.time ? Number(result.time) : null,
      memory: result.memory || null,
    };
  } catch (error) {
    return {
      success: false,
      output: "",
      error:
        error.name === "AbortError"
          ? "Execution timed out after 20 seconds."
          : error.message || "Unable to execute code.",
      status: "Failed",
      executionTime: null,
      memory: null,
    };
  } finally {
    clear();
  }
}

export async function runAgainstTestCases(language, sourceCode, testCases = [], problem = null) {
  const normalizedTestCases = Array.isArray(testCases) ? testCases : [];
  const results = [];
  let totalTime = 0;
  let passedCount = 0;

  for (const [index, testCase] of normalizedTestCases.entries()) {
    const execution = await executeCode(language, sourceCode, testCase.input || "", problem);
    const actual = normalizeOutput(execution.output);
    const expected = normalizeOutput(testCase.output);
    const passed = execution.success && actual === expected;

    if (execution.executionTime) {
      totalTime += execution.executionTime;
    }

    if (passed) {
      passedCount += 1;
    }

    results.push({
      id: `${index}-${testCase.input}`,
      input: testCase.input,
      expected,
      actual,
      passed,
      isHidden: Boolean(testCase.isHidden),
      error: execution.error,
      status: execution.status,
      executionTime: execution.executionTime,
    });

    if (!execution.success) {
      break;
    }
  }

  return {
    verdict: passedCount === normalizedTestCases.length ? "accepted" : "needs-review",
    passedCount,
    totalCount: normalizedTestCases.length,
    executionTime: totalTime || null,
    results,
  };
}
