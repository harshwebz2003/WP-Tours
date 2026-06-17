"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { apiPost } from "@/lib/api";
import { getSession, setSession, clearSession, isAuthenticated as checkAuth } from "@/lib/auth";
import type { User, AuthTokens } from "@/lib/auth";
import toast from "react-hot-toast";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<boolean>;
  updateUser: (updates: Partial<User>) => void;
  loginWithGoogle: () => void;
}

interface RegisterData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate from localStorage
  useEffect(() => {
    const stored = getSession();
    setUser(stored);
    setIsLoading(false);

    const handleLogin = (e: Event) => {
      const detail = (e as CustomEvent<User>).detail;
      setUser(detail);
    };
    const handleLogout = () => setUser(null);

    window.addEventListener("auth:login", handleLogin);
    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:login", handleLogin);
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiPost<AuthResponse>("/auth/login", { email, password });
      if (response.success && response.data) {
        const { user: authUser, accessToken, refreshToken } = response.data;
        const tokens: AuthTokens = { accessToken, refreshToken };
        setSession(authUser, tokens);
        setUser(authUser);
        toast.success(`Welcome back, ${authUser.name.split(" ")[0]}!`);
        return true;
      }
      return false;
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "message" in err
          ? (err as { message: string }).message
          : "Login failed";
      toast.error(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterData): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiPost<AuthResponse>("/auth/register", data);
      if (response.success && response.data) {
        const { user: authUser, accessToken, refreshToken } = response.data;
        const tokens: AuthTokens = { accessToken, refreshToken };
        setSession(authUser, tokens);
        setUser(authUser);
        toast.success("Welcome to WP Tours & Travels!");
        return true;
      }
      return false;
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "message" in err
          ? (err as { message: string }).message
          : "Registration failed";
      toast.error(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiPost("/auth/logout");
    } catch {
      // Ignore
    } finally {
      clearSession();
      setUser(null);
      toast.success("Logged out successfully");
      router.push("/");
    }
  }, [router]);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  }, []);

  const loginWithGoogle = useCallback(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    window.location.href = `${apiUrl}/api/auth/google`;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: checkAuth(),
        isAdmin: user?.role === "admin" || user?.role === "super_admin",
        isSuperAdmin: user?.role === "super_admin",
        login,
        logout,
        register,
        updateUser,
        loginWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}
