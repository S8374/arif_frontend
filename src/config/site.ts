export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  /** Fallbacks only — the live values come from Admin → Settings. */
  defaultName: 'Dawatut Sunnah',
  currency: 'BDT',
};

/** Server-only: where Server Components reach the API directly. */
export const API_URL = process.env.API_URL ?? 'http://localhost:4100';
