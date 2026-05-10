/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_STRIPE_KEY: string;
  readonly VITE_GOOGLE_CLIENT_ID: string;
  readonly VITE_FACEBOOK_APP_ID: string;
  readonly VITE_APPLE_CLIENT_ID: string;
  readonly VITE_MERCADOPAGO_KEY: string;
  readonly VITE_VIMEO_TOKEN: string;
  readonly VITE_CLOUDINARY_CLOUD: string;
  readonly VITE_SENTRY_DSN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
