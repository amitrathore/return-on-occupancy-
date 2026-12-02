/** Public form configuration. The Turnstile site key is public by design. */
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGck5trb352Yc2wL";
/** Cloudflare's always-pass test key, used automatically on localhost. */
export const TURNSTILE_TEST_KEY = "1x00000000000000000000AA";

export const CONTACT_CATEGORIES = [
  "General feedback",
  "Book inquiry",
  "Financial methodology",
  "Research collaboration",
  "Industry contribution",
  "Speaking and media",
  "Correction",
  "Technical issue",
] as const;

export const INDUSTRIES = [
  "Multifamily / residential",
  "Hospitality",
  "Commercial real estate",
  "Self-storage",
  "Senior living",
  "Student housing",
  "Coworking / flexible space",
  "Parking",
  "Data centers / infrastructure",
  "Investment / private equity",
  "Technology",
  "Research / education",
  "Other",
] as const;
