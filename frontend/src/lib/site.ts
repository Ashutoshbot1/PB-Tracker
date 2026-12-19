export const SITE_NAME = "PB-Tracker";

/** The public address of the site. Used for canonical links, the sitemap and share previews. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pb-tracker.ashutosh21.com").replace(/\/$/, "");

export const SITE_TITLE = "PB-Tracker — Gym workout log for sets, reps and weight";

export const SITE_DESCRIPTION =
  "A simple gym workout log. Record weight, reps and how hard every set felt, see the volume of each session, and share a workout with friends through a link.";

/** Dates are rendered on the server, so they use one fixed time zone. */
export const TIME_ZONE = process.env.NEXT_PUBLIC_TIME_ZONE || "Asia/Kolkata";
