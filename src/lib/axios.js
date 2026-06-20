import axios from "axios";

export const explicitApiUrl = import.meta.env.VITE_API_URL || "";
export const shouldUseRemoteApi = Boolean(explicitApiUrl);

let clerkTokenGetter = null;

export function registerClerkTokenGetter(getter) {
  clerkTokenGetter = getter;
}

const axiosInstance = axios.create({
  baseURL: explicitApiUrl || undefined,
  withCredentials: true,
});

axiosInstance.interceptors.request.use(async (config) => {
  if (typeof clerkTokenGetter === "function") {
    try {
      const token = await clerkTokenGetter();
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      return config;
    }
  }

  return config;
});

export default axiosInstance;
