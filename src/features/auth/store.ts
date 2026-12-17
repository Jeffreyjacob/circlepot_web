import { create } from "zustand";
import { toast } from "sonner";
import { api, refreshSession, setAccessToken, setSignedOutHandler } from "@/lib/api";
import { queryClient } from "@/lib/query-client";

export type User = { id: string; email: string; name: string };
export type AuthStatus = "loading" | "authed" | "anon";

type AuthState = {
  status: AuthStatus;
  user: User | null;
  /** Restores the session from the refresh cookie. Safe to call more than once. */
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clear: () => void;
};

let bootstrapping: Promise<void> | null = null;

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: "loading",
  user: null,

  bootstrap: () => {
    if (!bootstrapping) {
      bootstrapping = (async () => {
        const token = await refreshSession();
        if (!token) {
          set({ status: "anon", user: null });
          return;
        }
        try {
          const user = await api<User>("/users/me");
          set({ status: "authed", user });
        } catch {
          set({ status: "anon", user: null });
        }
      })();
    }
    return bootstrapping;
  },

  login: async (email, password) => {
    const result = await api<{ accessToken: string; user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
    setAccessToken(result.accessToken);
    set({ status: "authed", user: result.user });
  },

  logout: async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Even if the server can't be reached, end the session here.
    }
    get().clear();
  },

  clear: () => {
    setAccessToken(null);
    set({ status: "anon", user: null });
    queryClient.clear();
  },
}));

// If any request finds the session dead, send the person back to log in.
setSignedOutHandler(() => {
  const wasAuthed = useAuthStore.getState().status === "authed";
  useAuthStore.getState().clear();
  if (wasAuthed) toast.error("Your session has ended. Log in again.");
});
