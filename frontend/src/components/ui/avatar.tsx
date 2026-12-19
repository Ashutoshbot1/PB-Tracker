"use client";

import { useState } from "react";
import { UserIcon } from "@/components/ui/icons";

/**
 * The user's Google photo, or a plain person icon when there is no photo or
 * it fails to load. Purely decorative: callers give the surrounding link or
 * heading its accessible name.
 */
export function Avatar({ src, size }: { src?: string | null; size: number }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(src) && !failed;

  return (
    <span className="avatar" style={{ width: size, height: size }} aria-hidden>
      {showPhoto ? (
        // A plain img: Google photo URLs are already sized, and next/image
        // would need the googleusercontent host allow-listed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src!}
          alt=""
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <UserIcon width={Math.round(size * 0.55)} height={Math.round(size * 0.55)} />
      )}
    </span>
  );
}
