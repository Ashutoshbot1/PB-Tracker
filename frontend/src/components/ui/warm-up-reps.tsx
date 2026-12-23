"use client";

import { useEffect, useRef, useState } from "react";

const PASS_MS = 950;

function markerPosition(elapsed: number) {
  return 4 + 92 * (1 - Math.abs((elapsed % (2 * PASS_MS)) / PASS_MS - 1));
}

export function WarmUpReps() {
  const marker = useRef<HTMLSpanElement>(null);
  const startedAt = useRef(0);
  const scoredPass = useRef(-1);
  const [playing, setPlaying] = useState(false);
  const [reps, setReps] = useState(0);
  const [feedback, setFeedback] = useState("Hit the target zone.");

  useEffect(() => {
    if (!playing) return;

    let frame: number;
    function animate(now: number) {
      if (marker.current) {
        marker.current.style.left = `${markerPosition(Math.max(0, now - startedAt.current))}%`;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function lift() {
    if (!playing) {
      startedAt.current = performance.now();
      setPlaying(true);
      return;
    }

    const elapsed = performance.now() - startedAt.current;
    const position = markerPosition(elapsed);
    const pass = Math.floor(elapsed / PASS_MS);
    if (position < 45 || position > 65) {
      setFeedback("Missed. Try the next pass.");
    } else if (scoredPass.current !== pass) {
      scoredPass.current = pass;
      setReps((previous) => previous + 1);
      setFeedback("Good rep!");
    }
  }

  return (
    <section className="warm-up-reps" aria-label="Warm-up reps">
      <div className="warm-up-reps-row">
        <h2>Warm-up reps</h2>
        <span className="warm-up-reps-score">{reps} {reps === 1 ? "rep" : "reps"}</span>
      </div>
      <div className="warm-up-reps-track" aria-hidden="true">
        <span className="warm-up-reps-target" />
        <span ref={marker} className="warm-up-reps-marker" />
      </div>
      <div className="warm-up-reps-row">
        <button className="btn" type="button" onClick={lift}>{playing ? "Lift" : "Play"}</button>
        <span className="warm-up-reps-feedback" role="status">{feedback}</span>
      </div>
    </section>
  );
}
