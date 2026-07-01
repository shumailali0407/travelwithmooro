export type UserRole = 'user' | 'admin';
export type TripDifficulty = 'easy' | 'moderate' | 'challenging' | 'extreme';
export type TripStatus = 'draft' | 'published' | 'archived';
export type BookingStatus = 'pending' | 'confirmed' | 'partial_paid' | 'fully_paid' | 'cancelled';
export type PaymentType = 'full' | 'partial';
export type PaymentMethod = 'easypaisa' | 'jazzcash';
export type PaymentStatus = 'pending' | 'verified' | 'rejected';
export type BlogStatus = 'draft' | 'published' | 'archived';
export type NotificationType = 'booking' | 'payment' | 'trip' | 'system' | 'announcement';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: UserRole;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  region: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  accommodation?: string;
}

export interface TripFaq {
  question: string;
  answer: string;
}

export interface Trip {
  id: string;
  title: string;
  slug: string;
  destination_id: string | null;
  destination?: Destination;
  short_description: string;
  full_description: string | null;
  price: number;
  discounted_price: number | null;
  duration_days: number;
  seats_total: number;
  seats_available: number;
  departure_date: string | null;
  return_date: string | null;
  payment_deadline: string | null;
  trip_type: string | null;
  difficulty: TripDifficulty;
  images: string[];
  cover_image: string | null;
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  faqs: TripFaq[];
  map_embed_url: string | null;
  map_lat: number | null;
  map_lng: number | null;
  packing_checklist: string[];
  weather_info: string | null;
  is_featured: boolean;
  is_trending: boolean;
  status: TripStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  reviews?: Review[];
  _avg_rating?: number;
  _review_count?: number;
}

export interface TravelerInfo {
  name: string;
  cnic: string;
  phone: string;
  emergency_contact: string;
}

export interface Booking {
  id: string;
  booking_ref: string;
  user_id: string;
  trip_id: string;
  trip?: Trip;
  user?: Profile;
  seats: number;
  travelers: TravelerInfo[];
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  payment_type: PaymentType;
  payment_due_date: string | null;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  payments?: Payment[];
}

export interface Payment {
  id: string;
  booking_id: string;
  user_id: string;
  amount: number;
  payment_method: PaymentMethod;
  transaction_id: string | null;
  screenshot_url: string | null;
  status: PaymentStatus;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  trip_id: string;
  user_id: string;
  booking_id: string | null;
  rating: number;
  title: string | null;
  content: string;
  images: string[];
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
  user?: Profile;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  category_id: string | null;
  category?: BlogCategory;
  tags: string[];
  author_id: string | null;
  author?: Profile;
  status: BlogStatus;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  reading_time: number | null;
  views: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  url: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface Gallery {
  id: string;
  title: string;
  description: string | null;
  destination_id: string | null;
  trip_id: string | null;
  destination?: Destination;
  cover_image: string | null;
  images: GalleryImage[];
  is_featured: boolean;
  created_at: string;
}

export interface Testimonial {
  id: string;
  user_id: string | null;
  name: string;
  avatar: string | null;
  designation: string | null;
  content: string;
  rating: number;
  trip_name: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_amount: number;
  max_uses: number | null;
  uses_count: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  trip_id: string;
  trip?: Trip;
  created_at: string;
}

// ============================================================
// Admin dashboard stats
// ============================================================
export interface DashboardStats {
  totalBookings: number;
  totalRevenue: number;
  totalUsers: number;
  totalTrips: number;
  pendingBookings: number;
  pendingPayments: number;
  upcomingTrips: number;
  newUsersThisMonth: number;
}
