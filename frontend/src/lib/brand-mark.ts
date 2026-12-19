/**
 * The PB Tracker mark: a geometric lifter pressing a loaded barbell overhead.
 * Drawn on a 64×64 grid with hard edges so it stays sharp at 16px.
 * Shared by the favicon, the Apple touch icon and the social share image.
 */
export const BRAND = {
  bone: "#f5f2ea",
  ink: "#0d0d0d",
  green: "#14532d",
  forest: "#12241c",
  brass: "#c9a227",
} as const;

export function brandMarkShapes(body: string, bar: string): string {
  return [
    `<rect x="2" y="6" width="60" height="4" fill="${bar}"/>`,
    `<rect x="4" y="0" width="5" height="16" fill="${bar}"/>`,
    `<rect x="10" y="2" width="4" height="12" fill="${bar}"/>`,
    `<rect x="55" y="0" width="5" height="16" fill="${bar}"/>`,
    `<rect x="50" y="2" width="4" height="12" fill="${bar}"/>`,
    `<rect x="27.5" y="13" width="9" height="9" fill="${body}"/>`,
    `<polyline points="20,10 24,26 40,26 44,10" fill="none" stroke="${body}" stroke-width="6" stroke-linejoin="miter"/>`,
    `<path d="M24 26H40L37 44H27Z" fill="${body}"/>`,
    `<polyline points="29,44 24,62" fill="none" stroke="${body}" stroke-width="6"/>`,
    `<polyline points="35,44 40,62" fill="none" stroke="${body}" stroke-width="6"/>`,
  ].join("");
}

/** The app tile: green square, bone lifter, brass barbell. */
export function brandTileSvg(radius = 14): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${BRAND.green}"/><g transform="translate(10 10) scale(0.6875)">${brandMarkShapes(BRAND.bone, BRAND.brass)}</g></svg>`;
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
