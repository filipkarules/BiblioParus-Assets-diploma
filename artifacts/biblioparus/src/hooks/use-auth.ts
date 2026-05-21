import { useEffect } from "react";
import { setAuthTokenGetter } from "@workspace/api-client-react/custom-fetch";
import { useGetMe } from "@workspace/api-client-react";
import { create } from "zustand";

interface AuthState {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("bp_token"),
  setToken: (token) => {
    if (token) {
      localStorage.setItem("bp_token", token);
    } else {
      localStorage.removeItem("bp_token");
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem("bp_token");
    set({ token: null });
  },
}));

// Set up the API client token getter
setAuthTokenGetter(() => localStorage.getItem("bp_token"));

export function useAuth() {
  const { token, setToken, logout } = useAuthStore();
  const { data: user, isLoading, error } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    },
  });

  useEffect(() => {
    if (error) {
      logout();
    }
  }, [error, logout]);

  return {
    user,
    isAuthenticated: !!user,
    isLoading: isLoading && !!token,
    login: (newToken: string) => setToken(newToken),
    logout,
  };
}
