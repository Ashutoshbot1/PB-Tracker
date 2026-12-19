"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "@/lib/types";

/** Runs a server action that isn't a form submit and keeps its error message. */
export function useServerCall() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(call: () => Promise<ActionState>, onOk?: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await call();
      if (!result.ok) setError(result.message ?? "That didn't work. Try again.");
      else onOk?.();
    });
  }

  return { pending, error, run };
}
