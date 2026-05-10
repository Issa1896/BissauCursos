import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import api from "../lib/axios";
import type { User, AuthTokens, LoginRequest, RegisterRequest } from "../types";

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  loadUser: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (data: LoginRequest) => {
        const response = await api.post<{ user: User; tokens: AuthTokens }>(
          "/auth/login/",
          data,
        );
        set({
          user: response.data.user,
          tokens: response.data.tokens,
          isAuthenticated: true,
        });
      },

      register: async (data: RegisterRequest) => {
        const response = await api.post<{ user: User; tokens: AuthTokens }>(
          "/auth/register/",
          data,
        );
        set({
          user: response.data.user,
          tokens: response.data.tokens,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({ user: null, tokens: null, isAuthenticated: false });
      },

      refreshToken: async () => {
        const { tokens } = get();
        if (!tokens?.refresh) throw new Error("No refresh token");
        const response = await api.post<{ access: string }>(
          "/auth/token/refresh/",
          { refresh: tokens.refresh },
        );
        set({
          tokens: { access: response.data.access, refresh: tokens.refresh },
        });
      },

      updateUser: (userData: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },

      loadUser: async () => {
        try {
          const { tokens } = get();
          if (!tokens?.access) {
            set({ isLoading: false });
            return;
          }
          const response = await api.get<User>("/auth/me/");
          set({ user: response.data, isAuthenticated: true, isLoading: false });
        } catch {
          set({ user: null, tokens: null, isAuthenticated: false, isLoading: false });
        }
      },

      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tokens: state.tokens,
        user: state.user,
      }),
    },
  ),
);

export default useAuthStore;
