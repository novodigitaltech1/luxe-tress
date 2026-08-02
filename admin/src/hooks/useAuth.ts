"use client";

import { useState, useEffect, createContext, useContext, useCallback, useRef, type ReactNode, createElement } from "react";
import { useRouter, usePathname } from "next/navigation";
import api, { ApiError } from "@/lib/api";
import type { AdminUser } from "@/types";

interface AuthContextType {
  user: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const hasChecked = useRef(false);

  const clearAuth = useCallback(() => {
    localStorage.removeItem("admin_token");
    api.setToken(null);
    setUser(null);
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      api.setToken(token);
      const response = await api.getProfile();
      if (response.success) {
        setUser(response.data);
      } else {
        clearAuth();
      }
    } catch (err) {
      // Only clear auth on 401 (invalid/expired token).
      // Transient errors (network, server down) keep the token so the user stays logged in.
      if (err instanceof ApiError && err.status === 401) {
        clearAuth();
      }
      // On network errors: leave user/token as-is. Don't log them out
      // just because the backend is temporarily unreachable.
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (hasChecked.current && !user && localStorage.getItem("admin_token")) {
      checkAuth();
    }
    hasChecked.current = true;
  }, [pathname, checkAuth, user]);

  const login = async (email: string, password: string) => {
    const response = await api.login(email, password);
    if (response.success) {
      const token = response.data.accessToken || response.data.token;
      localStorage.setItem("admin_token", token);
      api.setToken(token);
      try {
        const profile = await api.getProfile();
        if (profile.success) setUser(profile.data);
      } catch {}
      router.push("/");
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    } finally {
      localStorage.removeItem("admin_token");
      api.setToken(null);
      setUser(null);
      router.push("/login");
    }
  };

  const contextValue: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  };

  return createElement(
    AuthContext.Provider,
    { value: contextValue },
    children
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function useAuthGuard() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  return { isAuthenticated, isLoading };
}
