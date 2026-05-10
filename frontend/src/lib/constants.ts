export const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

export const APP_NAME = "BissauCursos";
export const APP_DESCRIPTION = "Aprenda Crioulo Guineense";
export const APP_URL = "https://bissaucursos.com";

export const LESSON_TYPES = {
  VIDEO: "video",
  ARTICLE: "article",
  QUIZ: "quiz",
  EXERCISE: "exercise",
  DOWNLOADABLE: "downloadable",
} as const;

export const COURSE_LEVELS = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
  ALL: "all",
} as const;

export const PAYMENT_METHODS = ["stripe", "paypal", "mercadopago"];

export const XP_REWARDS = {
  LESSON_COMPLETED: 10,
  COURSE_COMPLETED: 50,
  LOGIN_STREAK: 5,
  QUIZ_PASSED: 20,
  ACHIEVEMENT_UNLOCKED: 30,
  REVIEW_CREATED: 15,
} as const;

export const RANKING_PERIODS = ["weekly", "monthly", "all_time"] as const;

export const THEME_STORAGE_KEY = "bissaucursos-theme";
