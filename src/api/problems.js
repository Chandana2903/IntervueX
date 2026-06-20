import axiosInstance, { shouldUseRemoteApi } from "../lib/axios";
import { FALLBACK_PROBLEMS } from "../data/problems";
import { createProblemId, mergeProblems, normalizeProblem, safeJsonParse } from "../lib/utils";

const STORAGE_KEY = "intervuex-local-problems";

function getLocalProblems() {
  if (typeof window === "undefined") {
    return [];
  }

  const stored = safeJsonParse(window.localStorage.getItem(STORAGE_KEY), []);
  return (Array.isArray(stored) ? stored : []).map(normalizeProblem);
}

function setLocalProblems(problems) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(problems));
}

export const problemsApi = {
  async listProblems() {
    if (!shouldUseRemoteApi) {
      return {
        problems: mergeProblems(getLocalProblems(), FALLBACK_PROBLEMS),
        source: "fallback",
      };
    }

    try {
      const response = await axiosInstance.get("/problems");
      const remoteProblems = (response.data.problems || []).map(normalizeProblem);
      const localProblems = getLocalProblems();
      return {
        problems: mergeProblems(localProblems, remoteProblems, FALLBACK_PROBLEMS),
        source: "remote",
      };
    } catch {
      return {
        problems: mergeProblems(getLocalProblems(), FALLBACK_PROBLEMS),
        source: "fallback",
      };
    }
  },

  async getProblem(id) {
    const { problems } = await this.listProblems();
    return problems.find((problem) => problem._id === id);
  },

  async createProblem(problem) {
    const payload = {
      ...problem,
      difficulty: (problem.difficulty || "easy").toLowerCase(),
    };

    if (!shouldUseRemoteApi) {
      const localProblems = getLocalProblems();
      const createdProblem = normalizeProblem({
        ...payload,
        _id: createProblemId(payload.title),
        isCustom: true,
        createdAt: new Date().toISOString(),
      });

      setLocalProblems([createdProblem, ...localProblems]);

      return {
        problem: createdProblem,
        source: "local",
      };
    }

    try {
      const response = await axiosInstance.post("/problems", payload);
      return {
        problem: normalizeProblem(response.data.problem),
        source: "remote",
      };
    } catch {
      const localProblems = getLocalProblems();
      const createdProblem = normalizeProblem({
        ...payload,
        _id: createProblemId(payload.title),
        isCustom: true,
        createdAt: new Date().toISOString(),
      });

      setLocalProblems([createdProblem, ...localProblems]);

      return {
        problem: createdProblem,
        source: "local",
      };
    }
  },
};
