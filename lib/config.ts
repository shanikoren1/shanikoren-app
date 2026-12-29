/**
 * Central config for the community site.
 * EDIT THESE when Shani provides the real values — nothing else needs to change.
 */

export const SITE = {
  name: "Become",
  // The community is a wing of Hastandart, living on community.hastandart.com
  parentBrand: "Hastandart",
  tagline: "The best time is now.",
  subTagline: "Be a builder of your own life.",
  sprintWeeks: 3,
};

/**
 * The "get in" action after the survey — the Become community lives here.
 *
 * WHATSAPP_URL: the community WhatsApp group invite link.
 *   TODO(Shani): paste your WhatsApp group link (looks like https://chat.whatsapp.com/XXXX).
 *   Until set, the WhatsApp action is hidden so nothing links to a dead URL.
 */
export const WHATSAPP_URL = "https://chat.whatsapp.com/Ksu4PL1OZCB9vFou2TzqyZ?mode=gi_t";

/**
 * Shani's photo for the "Meet Shani" section on the home page.
 *   Put the file in public/ (portrait, about 1000x1250) and write its path here,
 *   for example "/shani.jpg". While it is empty the section shows without a photo.
 */
export const PORTRAIT: string = "/shani.webp";

/** The wide photo under "Meet Shani". */
export const STAGE_PHOTO = {
  src: "/shani-speaking.webp",
  alt: "Shani on stage, speaking about AI to a full lecture hall",
};

/** Shani's AI agency. The bridge on the home page leads here. */
export const HASTANDART_URL = "https://hastandart.com";

/**
 * How to reach Shani, shown under "Let's talk about your team".
 *   PHONE: write it with the country code, for example "+972 50 000 0000".
 *   While it is empty the WhatsApp and call buttons do not show.
 */
export const PHONE: string = "+972 54 521 2666";
export const EMAIL = "hastandart11@gmail.com";

/**
 * Atomic Habits on Spotify. Podcast (the show) comes first, audiobook second.
 */
export const PODCAST_URL = "https://open.spotify.com/show/1IoRb7aM7p7tKObpxpf6TO";
export const AUDIOBOOK_URL = "https://open.spotify.com/episode/2FNSkBN1muPkO88xtXN1Sm";

/**
 * Where join + check-in data is stored.
 *
 * SHEETS_WEBHOOK_URL: a Google Apps Script Web App bound to the community
 *   Google Sheet that appends a row on POST. See COMMUNITY_SETUP.md for the
 *   exact script + deploy steps. Leave "" until deployed — the app still works
 *   (it just relies on the Formspree notification below).
 *
 * FORMSPREE_URL: email notification so Shani gets pinged on every join and every meeting request.
 *   Reuses the existing Hastandart Formspree endpoint by default.
 */
export const SHEETS_WEBHOOK_URL = "";
export const FORMSPREE_URL = "https://formspree.io/f/mkokewkq";
