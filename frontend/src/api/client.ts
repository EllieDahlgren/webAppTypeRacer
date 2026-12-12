import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { useToastStore } from "../store/toastStore";

const API_URL = import.meta.env.VITE_API_URL as string;

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set: (tokens: { access: string; refresh?: string }) => {
    localStorage.setItem(ACCESS_KEY, tokens.access);
    if (tokens.refresh) localStorage.setItem(REFRESH_KEY, tokens.refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

function notifyIfServerProblem(error: unknown): void {
  if (!axios.isAxiosError(error)) return;
  const { show } = useToastStore.getState();
  if (!error.response) show("Cannot reach the server.");
  else if (error.response.status === 403)
    show("You are not allowed to do that.");
  else if (error.response.status >= 500)
    show("The server had a problem. Try again shortly.");
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) throw error;
    const original = error.config as RetriableConfig;
    const isAuthCall = original.url?.includes("/auth/");

    if (error.response?.status === 401 && !original._retried && !isAuthCall) {
      const refresh = tokenStorage.getRefresh();
      if (refresh) {
        original._retried = true;
        try {
          const { data } = await axios.post<{ access: string }>(
            `${API_URL}/auth/refresh/`,
            { refresh },
          );
          tokenStorage.set({ access: data.access });
          return api(original);
        } catch {
          tokenStorage.clear();
        }
      }
    }

    notifyIfServerProblem(error);
    throw error;
  },
);
