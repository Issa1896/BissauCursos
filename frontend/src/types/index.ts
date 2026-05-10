// User types
export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  is_student: boolean;
  is_teacher: boolean;
  is_affiliate: boolean;
  is_verified: boolean;
  level: number;
  xp_points: number;
  streak_days: number;
  referral_code: string;
  created_at: string;
}

// Auth types
export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  password2: string;
  full_name: string;
  referral_code?: string;
}

// Course types
export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  children?: Category[];
}

export interface Course {
  id: number;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  short_description: string;
  category: Category;
  teacher: User;
  price_monthly: string;
  price_lifetime: string;
  promotional_price: string;
  is_free: boolean;
  has_certificate: boolean;
  thumbnail: string;
  level: string;
  language: string;
  duration_hours: number;
  total_lessons: number;
  total_modules: number;
  average_rating: number;
  total_enrollments: number;
  total_reviews: number;
  is_published: boolean;
  is_featured: boolean;
  is_popular: boolean;
  tags: string[];
}

export interface Module {
  id: number;
  course: number;
  title: string;
  slug: string;
  description: string;
  order: number;
  is_free: boolean;
  lessons: Lesson[];
}

export interface Lesson {
  id: number;
  module: number;
  title: string;
  slug: string;
  description: string;
  content: string;
  video_url: string;
  video_duration: number;
  lesson_type: string;
  order: number;
  is_free: boolean;
  is_published: boolean;
  estimated_duration: number;
}

export interface Enrollment {
  id: number;
  course: Course;
  enrolled_at: string;
  completed_at: string;
  is_completed: boolean;
  progress_percentage: number;
  certificate_generated: boolean;
}

export interface LessonProgress {
  id: number;
  lesson: number;
  completed: boolean;
  completed_at: string;
  time_watched: number;
  score: number;
}

// Payment types
export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
  gateway: string;
}

export interface Subscription {
  id: number;
  plan_type: string;
  status: string;
  current_period_end: string;
  next_billing_date: string;
}

export interface Coupon {
  code: string;
  discount_type: string;
  discount_value: number;
}

// Certificate types
export interface Certificate {
  id: number;
  certificate_code: string;
  student_name: string;
  course_name: string;
  issue_date: string;
  is_verified: boolean;
  pdf_file: string;
}

// Gamification types
export interface Level {
  number: number;
  title: string;
  min_xp: number;
  badge_icon: string;
  badge_color: string;
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  badge_icon: string;
  xp_reward: number;
  unlocked: boolean;
  unlocked_at: string;
  progress_percentage: number;
}

export interface LeaderboardEntry {
  user: { id: number; full_name: string; avatar: string };
  score: number;
  rank: number;
}

export interface DailyGoal {
  id: number;
  goal_type: string;
  target_value: number;
  current_value: number;
  is_completed: boolean;
  date: string;
}

// Notification types
export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  action_url: string;
  is_read: boolean;
  created_at: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: { code: string; message: string; details: Record<string, string[]> };
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
