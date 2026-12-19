/** Where the visitor's light or dark choice is saved in the browser. */
export const THEME_KEY = "pbt-theme";

export type Theme = "light" | "dark";

/** Browser bar colour for each theme. Keep in step with --paper in globals.css. */
export const THEME_COLOR: Record<Theme, string> = { light: "#f5f2ea", dark: "#0e131d" };

/**
 * Runs in <head> before the page paints, so there is no flash of the wrong theme.
 * Uses the saved choice, otherwise the device setting, and keeps following the
 * device setting while nothing is saved.
 */
export const themeScript = `(function(){try{var k=${JSON.stringify(THEME_KEY)},d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");function s(){var t=localStorage.getItem(k);d.dataset.theme=t==="light"||t==="dark"?t:m.matches?"dark":"light"}s();m.addEventListener("change",s)}catch(e){}})();`;
