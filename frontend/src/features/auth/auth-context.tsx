"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from "@/lib/api/auth";
import { ApiError, clearStoredToken, getStoredToken } from "@/lib/api/client";
import type {
  UserLoginRequest,
  UserRegisterRequest,
  UserResponse,
} from "@/types/api";

interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authError: string | null;
  login: (payload: UserLoginRequest) => Promise<UserResponse>;
  register: (payload: UserRegisterRequest) => Promise<UserResponse>;
  refreshUser: () => Promise<UserResponse | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshUser = useCallback(async (): Promise<UserResponse | null> => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setAuthError(null);
      return currentUser;
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        clearStoredToken();
        setUser(null);
        setAuthError(null);
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : "Unable to verify your current session."
        );
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      Promise.resolve().then(() => {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }

    fetchCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          setAuthError(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.isUnauthorized) {
          clearStoredToken();
          setUser(null);
          setAuthError(null);
        } else {
          setAuthError(
            err instanceof Error
              ? err.message
              : "Unable to verify your current session."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (payload: UserLoginRequest): Promise<UserResponse> => {
      setAuthError(null);
      await loginAccount(payload);
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      return currentUser;
    },
    []
  );

  const register = useCallback(
    async (payload: UserRegisterRequest): Promise<UserResponse> => {
      setAuthError(null);
      return registerAccount(payload);
    },
    []
  );

  const logout = useCallback(() => {
    logoutAccount();
    setUser(null);
    setAuthError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        authError,
        login,
        register,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
