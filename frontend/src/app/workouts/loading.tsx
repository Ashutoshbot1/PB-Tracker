export default function Loading() {
  return (
    <div className="stack" style={{ ["--stack" as string]: "18px" }} aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="skeleton" style={{ width: 90, height: 16 }} />
      <div className="skeleton" style={{ width: "60%", height: 44 }} />
      <div className="skeleton" style={{ height: 64 }} />
      <div className="skeleton" style={{ height: 160 }} />
      <div className="skeleton" style={{ height: 160 }} />
    </div>
  );
}
