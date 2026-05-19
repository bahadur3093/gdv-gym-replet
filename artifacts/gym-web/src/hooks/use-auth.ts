import { useState, useCallback } from "react";
import type { User } from "@workspace/api-client-react";

export interface AuthState {
  user: User | null;
  token: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>(() => {
    try {
      const token = localStorage.getItem("gym_token");
      const raw = localStorage.getItem("gym_user");
      const user: User | null = raw ? JSON.parse(raw) : null;
      return { token, user };
    } catch {
      return { token: null, user: null };
    }
  });

  const login = useCallback((user: User, token: string) => {
    localStorage.setItem("gym_token", token);
    localStorage.setItem("gym_user", JSON.stringify(user));
    setState({ user, token });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("gym_token");
    localStorage.removeItem("gym_user");
    setState({ user: null, token: null });
  }, []);

  return { user: state.user, token: state.token, isLoggedIn: !!state.token, login, logout };
}
