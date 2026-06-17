import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, isValid } from "date-fns";

// ============================================================
// CN — Tailwind class merge utility
// ============================================================
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ============================================================
// FORMAT PRICE — Currency formatter
// ============================================================
export function formatPrice(
  amount: number,
  currency: string = "USD",
  locale: string = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ============================================================
// FORMAT DATE
// ============================================================
export function formatDate(
  date: string | Date,
  formatStr: string = "MMMM d, yyyy"
): string {
  try {
    const dateObj = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(dateObj)) return "Invalid date";
    return format(dateObj, formatStr);
  } catch {
    return "Invalid date";
  }
}

export function formatDateShort(date: string | Date): string {
  return formatDate(date, "MMM d, yyyy");
}

export function formatDateRange(start: string | Date, end: string | Date): string {
  const s = typeof start === "string" ? parseISO(start) : start;
  const e = typeof end === "string" ? parseISO(end) : end;
  if (!isValid(s) || !isValid(e)) return "Invalid date range";
  const startMonth = format(s, "MMM d");
  const endFormatted = format(e, "MMM d, yyyy");
  return `${startMonth} - ${endFormatted}`;
}

// ============================================================
// GET IMAGE URL — Cloudinary URL builder
// ============================================================
const CLOUDINARY_BASE = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`
  : null;

export function getImageUrl(
  path: string,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
    format?: "webp" | "avif" | "auto";
  }
): string {
  if (!path) return "/images/placeholder.jpg";
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  if (CLOUDINARY_BASE) {
    const transforms: string[] = ["f_auto", "q_auto"];
    if (options?.width) transforms.push(`w_${options.width}`);
    if (options?.height) transforms.push(`h_${options.height}`);
    if (options?.quality) transforms.push(`q_${options.quality}`);
    return `${CLOUDINARY_BASE}/${transforms.join(",")}/wp-tours/${path}`;
  }
  return path.startsWith("/") ? path : `/${path}`;
}

// ============================================================
// TRUNCATE
// ============================================================
export function truncate(str: string, length: number = 100): string {
  if (!str) return "";
  if (str.length <= length) return str;
  return str.substring(0, length).trim() + "...";
}

// ============================================================
// GENERATE WHATSAPP LINK
// ============================================================
const WA_PHONE = "94711275414";

export function generateWhatsAppLink(message: string = ""): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WA_PHONE}${encoded ? `?text=${encoded}` : ""}`;
}

export function generateWhatsAppBookingLink(
  packageName: string,
  date?: string
): string {
  const msg = `Hello WP Tours & Travels!\n\nI am interested in booking: ${packageName}${date ? `\nDate: ${date}` : ""}\n\nPlease provide more details.`;
  return generateWhatsAppLink(msg);
}

// ============================================================
// SLUGIFY
// ============================================================
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ============================================================
// CALCULATE NIGHTS
// ============================================================
export function calculateNights(checkIn: Date, checkOut: Date): number {
  const diff = checkOut.getTime() - checkIn.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// ============================================================
// GET INITIALS
// ============================================================
export function getInitials(name: string): string {
  if (!name) return "??";
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

// ============================================================
// DEBOUNCE
// ============================================================
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ============================================================
// GET STATUS COLOR
// ============================================================
export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    pending: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    confirmed: "text-green-400 bg-green-400/10 border-green-400/20",
    completed: "text-teal-400 bg-teal-400/10 border-teal-400/20",
    cancelled: "text-red-400 bg-red-400/10 border-red-400/20",
    active: "text-green-400 bg-green-400/10 border-green-400/20",
    inactive: "text-gray-400 bg-gray-400/10 border-gray-400/20",
  };
  return map[status.toLowerCase()] || "text-gray-400 bg-gray-400/10 border-gray-400/20";
}

// ============================================================
// COPY TO CLIPBOARD
// ============================================================
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement("textarea");
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    return true;
  }
}

// ============================================================
// RANDOM ID
// ============================================================
export function randomId(): string {
  return Math.random().toString(36).substring(2, 10);
}
