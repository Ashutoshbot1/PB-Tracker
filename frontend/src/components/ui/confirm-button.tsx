"use client";

import { useEffect, useRef, useState } from "react";
import { BusyLabel } from "@/components/ui/form-bits";

/**
 * A two-tap button: the first tap arms it (it shows `armedLabel` for four
 * seconds), the second runs `onConfirm`.
 */
export function ConfirmButton({
  label,
  armedLabel,
  onConfirm,
  pending,
  className = "btn btn-danger",
}: {
  label: React.ReactNode;
  armedLabel: React.ReactNode;
  onConfirm: () => void;
  pending: boolean;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <button
      type="button"
      className={`${className}${armed ? " is-armed" : ""}`}
      disabled={pending}
      aria-busy={pending || undefined}
      data-busy={pending || undefined}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
          return;
        }
        setArmed(true);
        timer.current = setTimeout(() => setArmed(false), 4000);
      }}
    >
      <BusyLabel pending={pending} pendingText="Deleting">
        {armed ? armedLabel : label}
      </BusyLabel>
    </button>
  );
}
