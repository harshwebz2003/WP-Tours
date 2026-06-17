// ================================================================
// WP Tours & Travels — Shared TypeScript Types
// ================================================================

export type Role = 'USER' | 'ADMIN' | 'SUPER_ADMIN';
export type PackageCategory = 'LUXURY' | 'BUDGET' | 'FAMILY' | 'ADVENTURE' | 'HONEYMOON' | 'WILDLIFE' | 'CAMPING' | 'SURFING';
export type BookingType = 'PACKAGE' | 'HOTEL' | 'TRANSPORT';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'REFUNDED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'STRIPE' | 'PAYPAL' | 'BANK_TRANSFER';
export type TransportType = 'CAR' | 'VAN' | 'BUS' | 'TUKTUK' | 'AIRPORT_PICKUP' | 'DRIVER';
export type CouponType = 'PERCENT' | 'FIXED';
export type MediaType = 'IMAGE' | 'VIDEO';
export type NotificationType = 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED' | 'PAYMENT_RECEIVED' | 'REVIEW_POSTED' | 'GENERAL' | 'PROMOTION';
export type WishlistItemType = 'DESTINATION' | 'PACKAGE' | 'HOTEL';

// ─── User Types ──────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string | null;
  phone?: string | null;
  googleId?: string | null;
  isVerified: boolean;
  isActive: boolean;
  nationality?: string | null;
  language: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ─── Destination Types ───────────────────────────────────────────

export interface WeatherInfo {
  jan: string; feb: string; mar: string; apr: string;
  may: string; jun: string; jul: string; aug: string;
  sep: string; oct: string; nov: string; dec: string;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  description: string;
  history?: string | null;
  heroImage: string;
  droneVideo?: string | null;
  images: string[];
  country: string;
  region?: string | null;
  lat: number;
  lng: number;
  bestTime?: string | null;
  weather?: WeatherInfo | null;
  ticketPrice: number;
  tips: string[];
  rating: number;
  reviewCount: number;
  isActive: boolean;
  isFeatured: boolean;
  seoTitle?: string | null;
  seoDesc?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Package Types ───────────────────────────────────────────────

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  activities: string[];
  accommodation?: string;
  meals: string[];
}

export interface TourPackage {
  id: string;
  name: string;
  slug: string;
  category: PackageCategory;
  price: number;
  discountPrice?: number | null;
  duration: number;
  description: string;
  itinerary: ItineraryDay[];
  hotelName?: string | null;
  meals: string[];
  transport?: string | null;
  guide: boolean;
  images: string[];
  maxGuests: number;
  minGuests: number;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  isFeatured: boolean;
  destinationId?: string | null;
  destination?: Destination | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Hotel Types ─────────────────────────────────────────────────

export interface RoomType {
  name: string;
  price: number;
  capacity: number;
  amenities: string[];
  images: string[];
  available: number;
}

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  pricePerNight: number;
  stars: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  images: string[];
  rooms?: RoomType[] | null;
  checkInTime: string;
  checkOutTime: string;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Transport Types ─────────────────────────────────────────────

export interface Transport {
  id: string;
  type: TransportType;
  name: string;
  slug: string;
  description?: string | null;
  pricePerDay: number;
  capacity: number;
  features: string[];
  image?: string | null;
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Booking Types ───────────────────────────────────────────────

export interface Booking {
  id: string;
  bookingRef: string;
  type: BookingType;
  startDate: Date;
  endDate: Date;
  guests: number;
  totalPrice: number;
  discountAmount: number;
  finalPrice: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentIntentId?: string | null;
  notes?: string | null;
  invoicePdf?: string | null;
  userId: string;
  user?: User;
  package?: TourPackage | null;
  hotel?: Hotel | null;
  transport?: Transport | null;
  coupon?: Coupon | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Review Types ─────────────────────────────────────────────────

export interface Review {
  id: string;
  rating: number;
  title?: string | null;
  comment: string;
  images: string[];
  isApproved: boolean;
  helpfulCount: number;
  user?: User;
  destinationId?: string | null;
  packageId?: string | null;
  hotelId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Coupon Types ─────────────────────────────────────────────────

export interface Coupon {
  id: string;
  code: string;
  description?: string | null;
  discount: number;
  type: CouponType;
  minAmount: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  expiresAt?: Date | null;
}

// ─── Blog Types ───────────────────────────────────────────────────

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  coverImage?: string | null;
  author: string;
  tags: string[];
  readTime: number;
  views: number;
  isPublished: boolean;
  seoTitle?: string | null;
  seoDesc?: string | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── API Response Types ───────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// ─── Filter Types ─────────────────────────────────────────────────

export interface PackageFilters {
  category?: PackageCategory;
  minPrice?: number;
  maxPrice?: number;
  duration?: number;
  search?: string;
  page?: number;
  limit?: number;
  sort?: 'price_asc' | 'price_desc' | 'rating' | 'newest';
}

export interface HotelFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  stars?: number;
  amenities?: string[];
  search?: string;
  page?: number;
  limit?: number;
}

export interface DestinationFilters {
  region?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// ─── AI Types ─────────────────────────────────────────────────────

export interface AITravelRequest {
  budget: number;
  duration: number;
  interests: string[];
  startDate?: string;
  groupType: 'solo' | 'couple' | 'family' | 'group';
  groupSize: number;
}

export interface AITravelResponse {
  summary: string;
  estimatedCost: number;
  itinerary: ItineraryDay[];
  recommendedPackages: TourPackage[];
  tips: string[];
}

// ─── Analytics Types ──────────────────────────────────────────────

export interface AnalyticsSummary {
  totalRevenue: number;
  totalBookings: number;
  totalUsers: number;
  totalPackages: number;
  revenueChange: number;
  bookingsChange: number;
  usersChange: number;
  conversionRate: number;
}

export interface RevenueChart {
  month: string;
  revenue: number;
  bookings: number;
}

export interface BookingByCategory {
  category: string;
  count: number;
  revenue: number;
}
