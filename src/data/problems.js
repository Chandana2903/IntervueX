export const FALLBACK_PROBLEMS = [
  {
    _id: "fallback-two-sum",
    title: "Two Sum",
    difficulty: "easy",
    description:
      "Given an array of integers and a target value, print the zero-based indices of the two numbers whose sum equals the target.",
    inputFormat:
      "Line 1: space-separated integers.\nLine 2: target integer.",
    outputFormat: "Print the two indices separated by a space.",
    constraints:
      "2 <= n <= 100000\n-10^9 <= nums[i], target <= 10^9\nExactly one valid answer exists.",
    tags: ["Array", "Hash Table"],
    examples: [
      {
        input: "2 7 11 15\n9",
        output: "0 1",
        explanation: "2 + 7 equals 9, so the correct answer is 0 1.",
      },
      {
        input: "3 2 4\n6",
        output: "1 2",
        explanation: "2 + 4 equals 6, so the correct answer is 1 2.",
      },
    ],
    testCases: [
      { input: "2 7 11 15\n9", output: "0 1", isHidden: false },
      { input: "3 2 4\n6", output: "1 2", isHidden: false },
      { input: "3 3\n6", output: "0 1", isHidden: true },
    ],
    starterCode: {
      javascript: `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim().split("\\n");
const nums = (input[0] || "").trim().split(/\\s+/).filter(Boolean).map(Number);
const target = Number(input[1] || 0);

function solve(values, goal) {
  const seen = new Map();
  for (let index = 0; index < values.length; index += 1) {
    const complement = goal - values[index];
    if (seen.has(complement)) {
      return [seen.get(complement), index];
    }
    seen.set(values[index], index);
  }
  return [];
}

const answer = solve(nums, target);
console.log(answer.join(" "));
`,
      python: `import sys

lines = sys.stdin.read().strip().splitlines()
nums = list(map(int, lines[0].split())) if lines else []
target = int(lines[1]) if len(lines) > 1 else 0

def solve(values, goal):
    seen = {}
    for index, value in enumerate(values):
        complement = goal - value
        if complement in seen:
            return [seen[complement], index]
        seen[value] = index
    return []

print(" ".join(map(str, solve(nums, target))))
`,
      java: `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

public class Main {
  public static void main(String[] args) throws Exception {
    BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
    String[] numsLine = reader.readLine().trim().split("\\\\s+");
    int[] nums = new int[numsLine.length];
    for (int index = 0; index < numsLine.length; index++) {
      nums[index] = Integer.parseInt(numsLine[index]);
    }
    int target = Integer.parseInt(reader.readLine().trim());
    int[] answer = solve(nums, target);
    System.out.println(answer[0] + " " + answer[1]);
  }

  private static int[] solve(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int index = 0; index < nums.length; index++) {
      int complement = target - nums[index];
      if (seen.containsKey(complement)) {
        return new int[] { seen.get(complement), index };
      }
      seen.put(nums[index], index);
    }
    return new int[] {};
  }
}
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
  string line;
  getline(cin, line);
  stringstream numbers(line);
  vector<int> values;
  int value;
  while (numbers >> value) {
    values.push_back(value);
  }
  int target;
  cin >> target;

  unordered_map<int, int> seen;
  for (int index = 0; index < (int)values.size(); index++) {
    int complement = target - values[index];
    if (seen.count(complement)) {
      cout << seen[complement] << " " << index << "\\n";
      return 0;
    }
    seen[values[index]] = index;
  }
}
`,
      c: `#include <stdio.h>

int main() {
  int values[100000];
  int count = 0;
  int current;
  while (scanf("%d", &current) == 1) {
    values[count++] = current;
    if (getchar() == '\\n') {
      break;
    }
  }

  int target;
  scanf("%d", &target);

  for (int left = 0; left < count; left++) {
    for (int right = left + 1; right < count; right++) {
      if (values[left] + values[right] == target) {
        printf("%d %d\\n", left, right);
        return 0;
      }
    }
  }

  return 0;
}
`,
    },
  },
  {
    _id: "fallback-reverse-string",
    title: "Reverse String",
    difficulty: "easy",
    description:
      "Write a function that reverses a string. The input string is given as a sequence of characters and the reversed result should be printed.",
    inputFormat: "A single string.",
    outputFormat: "Print the reversed string.",
    constraints: "1 <= s.length <= 100000",
    tags: ["String", "Two Pointers"],
    examples: [
      {
        input: "intervuex",
        output: "xeuvretni",
        explanation: "Reverse the characters of the input string.",
      },
    ],
    testCases: [
      { input: "hello", output: "olleh", isHidden: false },
      { input: "intervuex", output: "xeuvretni", isHidden: true },
    ],
    starterCode: {
      javascript: `const fs = require("fs");\nconst text = fs.readFileSync(0, "utf8").trim();\n\nfunction solve(value) {\n  return value.split("").reverse().join("");\n}\n\nconsole.log(solve(text));\n`,
      python: `import sys\ntext = sys.stdin.read().strip()\nprint(text[::-1])\n`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));\n    String text = reader.readLine();\n    System.out.println(new StringBuilder(text).reverse());\n  }\n}\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  string text;\n  getline(cin, text);\n  reverse(text.begin(), text.end());\n  cout << text << "\\n";\n}\n`,
      c: `#include <stdio.h>\n#include <string.h>\n\nint main() {\n  char text[100005];\n  fgets(text, sizeof(text), stdin);\n  int length = strlen(text);\n  if (length > 0 && text[length - 1] == '\\n') {\n    text[--length] = '\\0';\n  }\n  for (int index = length - 1; index >= 0; index--) {\n    putchar(text[index]);\n  }\n  putchar('\\n');\n  return 0;\n}\n`,
    },
  },
  {
    _id: "fallback-valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "easy",
    description:
      "Given a string containing only brackets, determine whether the input string is valid.",
    inputFormat: "Single line containing the bracket string.",
    outputFormat: 'Print "true" if the string is valid, otherwise print "false".',
    constraints: "1 <= s.length <= 10000\nThe string only contains ()[]{} characters.",
    tags: ["Stack", "String"],
    examples: [
      {
        input: "()[]{}",
        output: "true",
        explanation: "Every opening bracket is closed in the correct order.",
      },
      {
        input: "(]",
        output: "false",
        explanation: "The closing bracket does not match the opening bracket.",
      },
    ],
    testCases: [
      { input: "()[]{}", output: "true", isHidden: false },
      { input: "(]", output: "false", isHidden: false },
      { input: "([{}])", output: "true", isHidden: true },
    ],
    starterCode: {
      javascript: `const fs = require("fs");
const text = fs.readFileSync(0, "utf8").trim();

function solve(value) {
  const pairs = new Map([
    [")", "("],
    ["]", "["],
    ["}", "{"],
  ]);
  const stack = [];

  for (const char of value) {
    if (pairs.has(char)) {
      if (stack.pop() !== pairs.get(char)) {
        return "false";
      }
      continue;
    }
    stack.push(char);
  }

  return stack.length === 0 ? "true" : "false";
}

console.log(solve(text));
`,
      python: `import sys

text = sys.stdin.read().strip()

def solve(value):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for char in value:
        if char in pairs:
            if not stack or stack.pop() != pairs[char]:
                return "false"
            continue
        stack.append(char)
    return "true" if not stack else "false"

print(solve(text))
`,
      java: `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

public class Main {
  public static void main(String[] args) throws Exception {
    BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
    System.out.println(solve(reader.readLine().trim()));
  }

  private static String solve(String value) {
    Map<Character, Character> pairs = new HashMap<>();
    pairs.put(')', '(');
    pairs.put(']', '[');
    pairs.put('}', '{');

    Deque<Character> stack = new ArrayDeque<>();
    for (char current : value.toCharArray()) {
      if (pairs.containsKey(current)) {
        if (stack.isEmpty() || stack.pop() != pairs.get(current)) {
          return "false";
        }
        continue;
      }
      stack.push(current);
    }
    return stack.isEmpty() ? "true" : "false";
  }
}
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
  string value;
  cin >> value;
  unordered_map<char, char> pairs = {{')', '('}, {']', '['}, {'}', '{'}};
  vector<char> stack;

  for (char current : value) {
    if (pairs.count(current)) {
      if (stack.empty() || stack.back() != pairs[current]) {
        cout << "false\\n";
        return 0;
      }
      stack.pop_back();
      continue;
    }
    stack.push_back(current);
  }

  cout << (stack.empty() ? "true" : "false") << "\\n";
}
`,
      c: `#include <stdio.h>
#include <string.h>

int main() {
  char text[10005];
  scanf("%10000s", text);
  char stack[10005];
  int top = -1;

  for (int index = 0; text[index] != '\\0'; index++) {
    char current = text[index];
    if (current == ')' || current == ']' || current == '}') {
      char expected = current == ')' ? '(' : (current == ']' ? '[' : '{');
      if (top < 0 || stack[top--] != expected) {
        printf("false\\n");
        return 0;
      }
    } else {
      stack[++top] = current;
    }
  }

  printf(top == -1 ? "true\\n" : "false\\n");
  return 0;
}
`,
    },
  },
  {
    _id: "fallback-merge-sorted-array",
    title: "Merge Sorted Array",
    difficulty: "medium",
    description:
      "Given two sorted integer arrays, merge them and print the result as a sorted sequence.",
    inputFormat:
      "Line 1: first sorted array as space-separated integers.\nLine 2: second sorted array as space-separated integers.",
    outputFormat: "Print the merged sorted array as space-separated integers.",
    constraints: "0 <= n, m <= 100000\n-10^9 <= nums[i] <= 10^9",
    tags: ["Array", "Two Pointers"],
    examples: [
      {
        input: "1 2 4\n1 3 4",
        output: "1 1 2 3 4 4",
        explanation: "Merge the two sorted arrays while keeping order.",
      },
    ],
    testCases: [
      { input: "1 2 4\n1 3 4", output: "1 1 2 3 4 4", isHidden: false },
      { input: "1 5 9\n2 4 10", output: "1 2 4 5 9 10", isHidden: true },
    ],
    starterCode: {
      javascript: `const fs = require("fs");
const [first = "", second = ""] = fs.readFileSync(0, "utf8").trim().split("\\n");
const left = first.trim().split(/\\s+/).filter(Boolean).map(Number);
const right = second.trim().split(/\\s+/).filter(Boolean).map(Number);

function solve(a, b) {
  const merged = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      merged.push(a[i++]);
    } else {
      merged.push(b[j++]);
    }
  }

  while (i < a.length) merged.push(a[i++]);
  while (j < b.length) merged.push(b[j++]);
  return merged;
}

console.log(solve(left, right).join(" "));
`,
      python: `import sys

lines = sys.stdin.read().strip().splitlines()
left = list(map(int, lines[0].split())) if lines else []
right = list(map(int, lines[1].split())) if len(lines) > 1 else []

def solve(a, b):
    merged = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    merged.extend(a[i:])
    merged.extend(b[j:])
    return merged

print(" ".join(map(str, solve(left, right))))
`,
      java: `import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public class Main {
  public static void main(String[] args) throws Exception {
    BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
    int[] left = parseLine(reader.readLine());
    int[] right = parseLine(reader.readLine());
    List<Integer> merged = solve(left, right);
    StringBuilder builder = new StringBuilder();
    for (int index = 0; index < merged.size(); index++) {
      if (index > 0) builder.append(" ");
      builder.append(merged.get(index));
    }
    System.out.println(builder);
  }

  private static int[] parseLine(String line) {
    String[] parts = line.trim().split("\\\\s+");
    int[] output = new int[parts.length];
    for (int index = 0; index < parts.length; index++) {
      output[index] = Integer.parseInt(parts[index]);
    }
    return output;
  }

  private static List<Integer> solve(int[] left, int[] right) {
    List<Integer> merged = new ArrayList<>();
    int i = 0;
    int j = 0;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) {
        merged.add(left[i++]);
      } else {
        merged.add(right[j++]);
      }
    }
    while (i < left.length) merged.add(left[i++]);
    while (j < right.length) merged.add(right[j++]);
    return merged;
  }
}
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
  string leftLine;
  string rightLine;
  getline(cin, leftLine);
  getline(cin, rightLine);
  stringstream leftStream(leftLine);
  stringstream rightStream(rightLine);
  vector<int> left;
  vector<int> right;
  int value;
  while (leftStream >> value) left.push_back(value);
  while (rightStream >> value) right.push_back(value);

  vector<int> merged;
  int i = 0;
  int j = 0;
  while (i < (int)left.size() && j < (int)right.size()) {
    if (left[i] <= right[j]) {
      merged.push_back(left[i++]);
    } else {
      merged.push_back(right[j++]);
    }
  }
  while (i < (int)left.size()) merged.push_back(left[i++]);
  while (j < (int)right.size()) merged.push_back(right[j++]);

  for (int index = 0; index < (int)merged.size(); index++) {
    if (index) cout << " ";
    cout << merged[index];
  }
  cout << "\\n";
}
`,
      c: `#include <stdio.h>

int main() {
  int left[100000];
  int right[100000];
  int leftCount = 0;
  int rightCount = 0;
  int value;

  while (scanf("%d", &value) == 1) {
    left[leftCount++] = value;
    if (getchar() == '\\n') {
      break;
    }
  }

  while (scanf("%d", &value) == 1) {
    right[rightCount++] = value;
    if (getchar() == '\\n') {
      break;
    }
  }

  int i = 0;
  int j = 0;
  while (i < leftCount && j < rightCount) {
    if (left[i] <= right[j]) {
      printf("%d", left[i++]);
    } else {
      printf("%d", right[j++]);
    }
    if (i < leftCount || j < rightCount) {
      printf(" ");
    }
  }
  while (i < leftCount) {
    printf("%d", left[i++]);
    if (i < leftCount || j < rightCount) {
      printf(" ");
    }
  }
  while (j < rightCount) {
    printf("%d", right[j++]);
    if (j < rightCount) {
      printf(" ");
    }
  }

  printf("\\n");
  return 0;
}
`,
    },
  },
  {
    _id: "fallback-maximum-subarray",
    title: "Maximum Subarray",
    difficulty: "medium",
    description:
      "Given an integer array nums, find the contiguous subarray with the largest sum and print that maximum sum.",
    inputFormat: "Space-separated integers on one line.",
    outputFormat: "Print the maximum subarray sum.",
    constraints: "1 <= n <= 100000\n-10000 <= nums[i] <= 10000",
    tags: ["Array", "Dynamic Programming"],
    examples: [
      {
        input: "-2 1 -3 4 -1 2 1 -5 4",
        output: "6",
        explanation: "The subarray [4, -1, 2, 1] has the largest sum.",
      },
      {
        input: "1",
        output: "1",
        explanation: "The only subarray is [1].",
      },
    ],
    testCases: [
      { input: "-2 1 -3 4 -1 2 1 -5 4", output: "6", isHidden: false },
      { input: "1", output: "1", isHidden: false },
      { input: "5 4 -1 7 8", output: "23", isHidden: true },
    ],
    starterCode: {
      javascript: `const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean).map(Number);\n\nfunction solve(values) {\n  let best = values[0];\n  let current = values[0];\n  for (let index = 1; index < values.length; index += 1) {\n    current = Math.max(values[index], current + values[index]);\n    best = Math.max(best, current);\n  }\n  return best;\n}\n\nconsole.log(solve(nums));\n`,
      python: `import sys\nnums = list(map(int, sys.stdin.read().strip().split()))\ncurrent = best = nums[0]\nfor value in nums[1:]:\n    current = max(value, current + value)\n    best = max(best, current)\nprint(best)\n`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));\n    String[] parts = reader.readLine().trim().split("\\\\s+");\n    int[] nums = new int[parts.length];\n    for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);\n    int current = nums[0];\n    int best = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n      current = Math.max(nums[i], current + nums[i]);\n      best = Math.max(best, current);\n    }\n    System.out.println(best);\n  }\n}\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  string line;\n  getline(cin, line);\n  stringstream stream(line);\n  vector<int> nums;\n  int value;\n  while (stream >> value) nums.push_back(value);\n  int current = nums[0];\n  int best = nums[0];\n  for (int index = 1; index < (int)nums.size(); index++) {\n    current = max(nums[index], current + nums[index]);\n    best = max(best, current);\n  }\n  cout << best << "\\n";\n}\n`,
      c: `#include <stdio.h>\n\nint main() {\n  int nums[100000];\n  int count = 0;\n  while (scanf("%d", &nums[count]) == 1) count++;\n  int current = nums[0];\n  int best = nums[0];\n  for (int index = 1; index < count; index++) {\n    current = nums[index] > current + nums[index] ? nums[index] : current + nums[index];\n    best = best > current ? best : current;\n  }\n  printf("%d\\n", best);\n  return 0;\n}\n`,
    },
  },
];

export const LANGUAGE_OPTIONS = [
  { value: "javascript", label: "JavaScript", monaco: "javascript", judge0Id: 63 },
  { value: "python", label: "Python", monaco: "python", judge0Id: 71 },
  { value: "java", label: "Java", monaco: "java", judge0Id: 62 },
  { value: "cpp", label: "C++", monaco: "cpp", judge0Id: 54 },
  { value: "c", label: "C", monaco: "c", judge0Id: 50 },
];

export const EMPTY_PROBLEM_DRAFT = {
  title: "",
  description: "",
  difficulty: "easy",
  inputFormat: "",
  outputFormat: "",
  constraints: "",
  examples: [
    { input: "", output: "", explanation: "" },
    { input: "", output: "", explanation: "" },
  ],
  testCases: [
    { input: "", output: "", isHidden: false },
    { input: "", output: "", isHidden: true },
  ],
  tags: [],
};
