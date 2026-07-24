"use client";

import { useState, useEffect, useCallback } from "react";
import type { User } from "@/types";
import {
  authApi,
  setTokens,
  clearTokens,
  getAccessToken,
} from "@/lib/api";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      authApi
        .getProfile()
        .then((res) => {
          if (res.success && res.data) {
            setState({
              user: res.data,
              isLoading: false,
              isAuthenticated: true,
            });
          } else {
            clearTokens();
            setState({ user: null, isLoading: false, isAuthenticated: false });
          }
        })
        .catch(() => {
          clearTokens();
          setState({ user: null, isLoading: false, isAuthenticated: false });
        });
    } else {
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    if (response.success && response.data) {
      const data = response.data as any;
      const accessToken = data.accessToken || data.tokens?.accessToken;
      const refreshToken = data.refreshToken || data.tokens?.refreshToken;
      if (!accessToken) throw new Error("No access token received");
      setTokens(accessToken, refreshToken);
      const profileRes = await authApi.getProfile();
      if (profileRes.success && profileRes.data) {
        setState({
          user: profileRes.data,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        setState({ user: null, isLoading: false, isAuthenticated: true });
      }
      return data;
    }
    throw new Error(response.message || "Login failed");
  }, []);

  const register = useCallback(
    async (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phone?: string;
    }) => {
      const response = await authApi.register(data);
      if (response.success && response.data) {
        const resData = response.data as any;
        const accessToken = resData.accessToken || resData.tokens?.accessToken;
        const refreshToken = resData.refreshToken || resData.tokens?.refreshToken;
        if (!accessToken) throw new Error("No access token received");
        setTokens(accessToken, refreshToken);
        const profileRes = await authApi.getProfile();
        if (profileRes.success && profileRes.data) {
          setState({
            user: profileRes.data,
            isLoading: false,
            isAuthenticated: true,
          });
        } else {
          setState({ user: null, isLoading: false, isAuthenticated: true });
        }
        return resData;
      }
      throw new Error(response.message || "Registration failed");
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearTokens();
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    const response = await authApi.updateProfile(data);
    if (response.success && response.data) {
      setState((prev) => ({
        ...prev,
        user: response.data,
      }));
      return response.data;
    }
    throw new Error(response.message || "Profile update failed");
  }, []);

  return {
    user: state.user,
    isLoading: state.isLoading,
    isAuthenticated: state.isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
  };
}
