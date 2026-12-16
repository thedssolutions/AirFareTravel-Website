"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api-client";
import { getCurrentAccount, signOut, type AccountUser } from "@/lib/auth-api";

type AuthContextValue = {
  user: AccountUser | null;
  isLoading: boolean;
  error: string;
  setUser: (user: AccountUser | null) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const authChangeVersion = useRef(0);

  function updateUser(account: AccountUser | null) {
    authChangeVersion.current += 1;
    setUser(account);
    setError("");
  }

  useEffect(() => {
    let active = true;
    const requestVersion = authChangeVersion.current;

    getCurrentAccount()
      .then((account) => {
        if (active && authChangeVersion.current === requestVersion) setUser(account);
      })
      .catch((reason: unknown) => {
        if (!active || authChangeVersion.current !== requestVersion) return;
        if (reason instanceof ApiError && reason.status === 401) {
          setUser(null);
          return;
        }
        setError(reason instanceof Error ? reason.message : "Could not check your account.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function logout() {
    await signOut();
    updateUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, error, setUser: updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
