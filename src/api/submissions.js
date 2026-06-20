import axiosInstance from "../lib/axios";
import { safeJsonParse } from "../lib/utils";

const STORAGE_KEY = "intervuex-local-submissions";

function getLocalSubmissions() {
  if (typeof window === "undefined") {
    return [];
  }

  const stored = safeJsonParse(window.localStorage.getItem(STORAGE_KEY), []);
  return Array.isArray(stored) ? stored : [];
}

function setLocalSubmissions(submissions) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
}

export const submissionsApi = {
  async list(sessionId) {
    try {
      const response = await axiosInstance.get(`/submissions?sessionId=${sessionId}`);
      return response.data.submissions || [];
    } catch {
      return getLocalSubmissions().filter((item) => item.sessionId === sessionId);
    }
  },

  async save(payload) {
    try {
      const response = await axiosInstance.post("/submissions", payload);
      return response.data.submission;
    } catch {
      const localSubmission = {
        ...payload,
        _id: `local-submission-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      const current = getLocalSubmissions();
      setLocalSubmissions([localSubmission, ...current]);

      return localSubmission;
    }
  },
};
