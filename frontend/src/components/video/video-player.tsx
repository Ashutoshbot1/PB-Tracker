"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CollapseIcon, ExpandIcon, XIcon } from "@/components/ui/icons";

/**
 * Plays a YouTube video in a modal the width of the page. Expand fills the
 * screen: the player grows to cover the window (works everywhere, iPhone
 * too) and the browser is asked for real full screen where it allows it.
 * Esc, the X or a tap outside the video closes it.
 */
export function VideoPlayer({ videoId, title, onClose }: { videoId: string; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const onChange = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement === dialog) document.exitFullscreen().catch(() => {});
    };
  }, []);

  function toggle() {
    const dialog = ref.current;
    if (!dialog) return;
    if (expanded) {
      setExpanded(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else {
      setExpanded(true);
      dialog.requestFullscreen?.().catch(() => {});
    }
  }

  // youtube-nocookie: no tracking cookies until the video plays.
  const src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;

  return createPortal(
    <dialog
      ref={ref}
      className={`vplayer${expanded ? " is-expanded" : ""}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (expanded) toggle();
        else onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !expanded) onClose();
      }}
    >
      <div className="vplayer-bar">
        <p className="vplayer-title">{title}</p>
        <button
          type="button"
          className="vplayer-btn"
          onClick={toggle}
          aria-label={expanded ? "Exit full screen" : "Full screen"}
          aria-pressed={expanded}
        >
          {expanded ? <CollapseIcon /> : <ExpandIcon />}
        </button>
        <button type="button" className="vplayer-btn" onClick={onClose} aria-label="Close video">
          <XIcon />
        </button>
      </div>
      <div className="vplayer-frame">
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </dialog>,
    document.body,
  );
}
