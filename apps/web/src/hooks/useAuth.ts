"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiPost } from "@/lib/api";
import { getSession, setSession, clearSession, isAuthenticated } from "@/lib/auth";
import type { User, AuthTokens } from "@/lib/auth";
import toast from "react-hot-toast";

interface LoginData {
  email: string;
  password: string;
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

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const stored = getSession();
    setUser(stored);
    setIsLoading(false);

    // Listen for auth events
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

  // ============================================================
  // LOGIN
  // ============================================================
  const login = useCallback(
    async (data: LoginData): Promise<boolean> => {
      setIsLoading(true);
      try {
        const response = await apiPost<AuthResponse>("/auth/login", data);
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
            : "Login failed. Please try again.";
        toast.error(message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // ============================================================
  // REGISTER
  // ============================================================
  const register = useCallback(
    async (data: RegisterData): Promise<boolean> => {
      setIsLoading(true);
      try {
        const response = await apiPost<AuthResponse>("/auth/register", data);
        if (response.success && response.data) {
          const { user: authUser, accessToken, refreshToken } = response.data;
          const tokens: AuthTokens = { accessToken, refreshToken };
          setSession(authUser, tokens);
          setUser(authUser);
          toast.success("Account created successfully! Welcome to WP Tours!");
          return true;
        }
        return false;
      } catch (err: unknown) {
        const message =
          typeof err === "object" && err !== null && "message" in err
            ? (err as { message: string }).message
            : "Registration failed. Please try again.";
        toast.error(message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // ============================================================
  // LOGOUT
  // ============================================================
  const logout = useCallback(async () => {
    try {
      await apiPost("/auth/logout");
    } catch {
      // Ignore error, clear session anyway
    } finally {
      clearSession();
      setUser(null);
      toast.success("Logged out successfully");
      router.push("/");
    }
  }, [router]);

  // ============================================================
  // GOOGLE OAUTH
  // ============================================================
  const loginWithGoogle = useCallback(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    window.location.href = `${apiUrl}/api/auth/google`;
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: isAuthenticated(),
    isAdmin: user?.role === "admin" || user?.role === "super_admin",
    isSuperAdmin: user?.role === "super_admin",
    login,
    logout,
    register,
    loginWithGoogle,
  };
}
