import axios from "axios";

const PISTON_URL = "https://emkc.org/api/v2/piston/execute";

const LANGUAGE_RUNTIME = {
  javascript: { language: "javascript", version: "18.15.0" },
  python: { language: "python", version: "3.10.0" },
  java: { language: "java", version: "15.0.2" },
  cpp: { language: "c++", version: "10.2.0" },
  c: { language: "c", version: "10.2.0" },
};

const FILE_NAMES = {
  javascript: "main.js",
  python: "main.py",
  java: "Main.java",
  cpp: "main.cpp",
  c: "main.c",
};

function normalizeJavaSource(sourceCode = "") {
  if (!sourceCode.trim()) {
    return sourceCode;
  }

  if (/public\s+class\s+Main\b/.test(sourceCode) || /class\s+Main\b/.test(sourceCode)) {
    return sourceCode;
  }

  return sourceCode.replace(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/, "public class Main").replace(
    /class\s+([A-Za-z_][A-Za-z0-9_]*)/,
    "class Main"
  );
}

function normalizeSource(language, sourceCode) {
  if (language === "java") {
    return normalizeJavaSource(sourceCode);
  }

  return sourceCode;
}

export async function runCode(req, res) {
  try {
    const { language = "javascript", source_code = "", stdin = "" } = req.body;
    const runtime = LANGUAGE_RUNTIME[language];

    if (!runtime) {
      return res.status(400).json({ message: "Unsupported language" });
    }

    const response = await axios.post(
      PISTON_URL,
      {
        language: runtime.language,
        version: runtime.version,
        files: [{ name: FILE_NAMES[language], content: normalizeSource(language, source_code) }],
        stdin,
      },
      {
        timeout: 20000,
      }
    );

    const run = response.data?.run || {};
    const compile = response.data?.compile || {};
    const error = run.stderr || compile.stderr || compile.output || "";

    res.status(200).json({
      output: run.stdout || "",
      error,
      status: error ? "Failed" : "Completed",
      executionTime: run.time ? Number(run.time) : null,
    });
  } catch (error) {
    console.error("runCode error:", error?.response?.data || error);
    res.status(500).json({
      output: "",
      error: error?.message || "Failed to execute code",
      status: "Failed",
      executionTime: null,
    });
  }
}
