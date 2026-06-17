export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: "user" | "admin" | "super_admin";
  isVerified: boolean;
  nationality?: string;
  language?: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSession {
  user: User;
  tokens: AuthTokens;
}

const USER_KEY = "wp_tours_user";
const ACCESS_TOKEN_KEY = "wp_tours_access_token";
const REFRESH_TOKEN_KEY = "wp_tours_refresh_token";

// ============================================================
// GET SESSION — Returns the current user from localStorage
// ============================================================
export function getSession(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

// ============================================================
// SET SESSION — Store user + tokens after login/register
// ============================================================
export function setSession(user: User, tokens: AuthTokens): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  // Dispatch custom event for context listeners
  window.dispatchEvent(new CustomEvent("auth:login", { detail: user }));
}

// ============================================================
// CLEAR SESSION — Logout
// ============================================================
export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.dispatchEvent(new Event("auth:logout"));
}

// ============================================================
// IS AUTHENTICATED — Check if user is logged in
// ============================================================
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  const user = getSession();
  return !!(token && user);
}

// ============================================================
// IS ADMIN — Check admin/super_admin role
// ============================================================
export function isAdmin(): boolean {
  const user = getSession();
  if (!user) return false;
  return user.role === "admin" || user.role === "super_admin";
}

// ============================================================
// IS SUPER ADMIN
// ============================================================
export function isSuperAdmin(): boolean {
  const user = getSession();
  if (!user) return false;
  return user.role === "super_admin";
}

// ============================================================
// UPDATE USER — Update stored user data (e.g. after profile update)
// ============================================================
export function updateStoredUser(updates: Partial<User>): void {
  const current = getSession();
  if (!current) return;
  const updated = { ...current, ...updates };
  localStorage.setItem(USER_KEY, JSON.stringify(updated));
}

// ============================================================
// GET ACCESS TOKEN
// ============================================================
export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}
