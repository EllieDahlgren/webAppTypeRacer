import { create } from "zustand";
import {
  fetchMe,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
} from "../api/auth";
import { tokenStorage } from "../api/client";
import type { LoginPayload, RegisterPayload, UserProfile } from "../types/api";

interface AuthState {
  user: UserProfile | null;
  loading: boolean; // true while we check a saved token on page load
  loadUser: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: tokenStorage.getAccess() !== null,

  loadUser: async () => {
    if (tokenStorage.getAccess() === null) {
      set({ loading: false });
      return;
    }
    try {
      set({ user: await fetchMe(), loading: false });
    } catch {
      tokenStorage.clear();
      set({ user: null, loading: false });
    }
  },

  login: async (payload) => {
    await apiLogin(payload);
    set({ user: await fetchMe() });
  },

  register: async (payload) => {
    await apiRegister(payload);
    await apiLogin({ username: payload.username, password: payload.password });
    set({ user: await fetchMe() });
  },

  logout: () => {
    apiLogout();
    set({ user: null });
  },
}));
