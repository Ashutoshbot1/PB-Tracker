import { ImageResponse } from "next/og";
import { BRAND, brandMarkShapes, svgDataUri } from "@/lib/brand-mark";

const MARK = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${brandMarkShapes(BRAND.ink, BRAND.green)}</svg>`,
);

export const alt = "PB Tracker — log every set, beat it next week";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROWS: [string, string, string, string][] = [
  ["1", "80 kg", "×10", "#9a7410"],
  ["2", "90 kg", "×8", "#c2551a"],
  ["3", "100 kg", "×5", "#a3241b"],
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f5f2ea", color: "#0d0d0d", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 800 }}>
            <img src={MARK} width={56} height={56} alt="" />
            PB Tracker
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 800, lineHeight: 0.95 }}>
            <span>Log every set.</span>
            <span style={{ color: "#14532d" }}>Beat it</span>
            <span>next week.</span>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#5e5a52" }}>Gym workout log · sets, reps, weight, effort</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: "auto",
            marginTop: 40,
            width: 380,
            height: 400,
            background: "#ffffff",
            border: "2px solid #ded8cb",
            borderRadius: 14,
            transform: "rotate(-2deg)",
          }}
        >
          <div style={{ display: "flex", padding: "24px 28px", borderBottom: "4px solid #0d0d0d", fontSize: 40, fontWeight: 800 }}>
            Back squat
          </div>
          {ROWS.map(([no, kg, reps, color]) => (
            <div key={no} style={{ display: "flex", alignItems: "center", padding: "22px 28px", borderBottom: "2px solid #ded8cb", fontSize: 34 }}>
              <span style={{ width: 50, color: "#6b675e", fontWeight: 700 }}>{no}</span>
              <span style={{ width: 150, fontWeight: 700 }}>{kg}</span>
              <span style={{ width: 90, fontWeight: 700 }}>{reps}</span>
              <span style={{ width: 22, height: 22, borderRadius: 4, background: color }} />
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
