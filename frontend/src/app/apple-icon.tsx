import { ImageResponse } from "next/og";
import { brandTileSvg, svgDataUri } from "@/lib/brand-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // iOS rounds the corners itself, so the tile is drawn square.
  return new ImageResponse(
    (
      <img src={svgDataUri(brandTileSvg(0))} width={180} height={180} alt="" />
    ),
    size,
  );
}
