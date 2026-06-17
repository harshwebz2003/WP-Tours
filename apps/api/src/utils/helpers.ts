import slugify from 'slugify';

// ─── Slugify Wrapper ──────────────────────────────────────────────
export function generateSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  });
}

// ─── Generate OTP ─────────────────────────────────────────────────
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ─── Calculate Nights ─────────────────────────────────────────────
export function calculateNights(startDate: Date | string, endDate: Date | string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}

// ─── Format Currency ──────────────────────────────────────────────
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

// ─── Paginate Helper ──────────────────────────────────────────────
export interface PaginationResult {
  skip: number;
  take: number;
}

export function paginate(page = 1, limit = 10): PaginationResult {
  const p = Math.max(1, page);
  const l = Math.max(1, limit);
  return {
    skip: (p - 1) * l,
    take: l,
  };
}

// ─── Sanitize User ────────────────────────────────────────────────
export function sanitizeUser<T extends Record<string, any>>(user: T): Omit<T, 'password' | 'refreshToken' | 'otp' | 'otpExpiry'> {
  const { password, refreshToken, otp, otpExpiry, ...sanitized } = user;
  return sanitized;
}
