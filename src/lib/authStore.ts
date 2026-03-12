import { create } from "zustand";
import type { UserRole } from "@/types";

const AUTH_TOKEN_KEY = "ems-token";
const AUTH_ROLE_KEY = "ems-role";

function setAuthCookie(token: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_TOKEN_KEY}=${encodeURIComponent(token)}; path=/; max-age=86400; samesite=strict`;
}

function clearAuthCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_TOKEN_KEY}=; path=/; max-age=0`;
}

interface AuthState {
  token: string | null;
  role: UserRole | null;
  login: (token: string, role: UserRole) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  role: null,

  login: (token, role) => {
    setAuthCookie(token);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      localStorage.setItem(AUTH_ROLE_KEY, role);
    }
    set({ token, role });
  },

  logout: () => {
    clearAuthCookie();
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_ROLE_KEY);
    }
    set({ token: null, role: null });
  },

  hydrate: () => {
    if (typeof document === "undefined") return;
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const role = localStorage.getItem(AUTH_ROLE_KEY) as UserRole | null;
    if (token && role) {
      setAuthCookie(token);
      set({ token, role });
    }
  },
}));

export { AUTH_TOKEN_KEY };
