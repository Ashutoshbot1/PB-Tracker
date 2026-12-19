"use client";

import { useEffect, useRef, type FormEvent } from "react";
import { XIcon } from "@/components/ui/icons";

const CLOSE_MS = 220;
const DRAG_CLOSE_PX = 110;

export type SheetControls = ReturnType<typeof useSheet>;

/**
 * Open and close motion for a sheet. On phones it slides up from the bottom;
 * dragging the handle down past a point (or flicking it) closes it, otherwise
 * it springs back. Every way of closing plays the same slide out, then calls
 * `onClose` so the parent can unmount it.
 */
/**
 * Keeps a phone sheet above the on-screen keyboard. Browsers shrink only the
 * visual viewport when the keyboard opens, so a sheet pinned to the bottom
 * would sit behind it. This lifts the sheet by the keyboard's height, caps its
 * height to what is still visible, and keeps the focused field in view.
 */
function useKeyboardInset(ref: React.RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialog = ref.current;
    const viewport = window.visualViewport;
    if (!dialog || !viewport) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
        dialog.style.setProperty("--keyboard", `${Math.round(keyboard)}px`);
        dialog.style.setProperty("--visible-height", `${Math.round(viewport.height)}px`);
        const field = document.activeElement;
        if (keyboard > 0 && field instanceof HTMLElement && dialog.contains(field)) {
          field.scrollIntoView({ block: "nearest" });
        }
      });
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    dialog.addEventListener("focusin", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      dialog.removeEventListener("focusin", update);
    };
  }, [ref]);
}

export function useSheet(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const drag = useRef<{ startY: number; lastY: number; lastT: number; speed: number } | null>(null);

  function close() {
    const dialog = ref.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A dragged sheet keeps its inline offset and slides on from there.
    dialog.classList.add("is-closing");
    window.setTimeout(onClose, reduce ? 0 : CLOSE_MS);
  }

  const dragProps = {
    onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      // Only phone bottom sheets get the drag (not full-screen ones); buttons
      // in the bar keep their own clicks.
      if (!window.matchMedia("(max-width: 559px)").matches) return;
      if (ref.current?.classList.contains("is-full")) return;
      if ((e.target as HTMLElement).closest("button")) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, speed: 0 };
      ref.current?.classList.add("is-dragging");
    },
    onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
      const d = drag.current;
      const dialog = ref.current;
      if (!d || !dialog) return;
      const dt = Math.max(1, e.timeStamp - d.lastT);
      d.speed = (e.clientY - d.lastY) / dt;
      d.lastY = e.clientY;
      d.lastT = e.timeStamp;
      dialog.style.transform = `translateY(${Math.max(0, e.clientY - d.startY)}px)`;
    },
    onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
      const d = drag.current;
      const dialog = ref.current;
      drag.current = null;
      if (!d || !dialog) return;
      dialog.classList.remove("is-dragging");
      if (e.clientY - d.startY > DRAG_CLOSE_PX || d.speed > 0.6) close();
      else dialog.style.transform = "";
    },
    onPointerCancel() {
      drag.current = null;
      const dialog = ref.current;
      if (!dialog) return;
      dialog.classList.remove("is-dragging");
      dialog.style.transform = "";
    },
  };

  return { ref, close, dragProps };
}

/**
 * The sheet itself: a modal dialog holding one form, with a drag handle and
 * title bar on top, `children` as the body and `footer` pinned at the bottom.
 * `focus` is a selector inside the sheet to focus when it opens.
 * `fullOnPhone` fills the whole screen on phones instead of a bottom sheet.
 */
export function Sheet({
  sheet,
  id,
  title,
  focus,
  onSubmit,
  onChange,
  footer,
  fullOnPhone = false,
  children,
}: {
  sheet: SheetControls;
  id: string;
  title: string;
  focus?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Lets typing clear a field's error (see useFormSubmit). */
  onChange?: (event: React.ChangeEvent<HTMLFormElement>) => void;
  footer: React.ReactNode;
  fullOnPhone?: boolean;
  children: React.ReactNode;
}) {
  const { ref, close, dragProps } = sheet;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    if (focus) dialog.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useKeyboardInset(ref);

  return (
    <dialog
      ref={ref}
      className={fullOnPhone ? "wdialog is-full" : "wdialog"}
      aria-labelledby={`${id}-heading`}
      onCancel={(e) => {
        // Esc: play the closing animation instead of vanishing.
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog itself.
        if (e.target === e.currentTarget) close();
      }}
    >
      <form onSubmit={onSubmit} onChange={onChange} className="wsheet" noValidate>
        <div className="wsheet-grab" {...dragProps}>
          <span className="wsheet-handle" aria-hidden />
          <div className="wsheet-bar">
            <h2 id={`${id}-heading`}>{title}</h2>
            <button type="button" className="icon-btn" onClick={close} aria-label="Close">
              <XIcon />
            </button>
          </div>
        </div>
        <div className="wsheet-body">{children}</div>
        <div className="wsheet-foot">{footer}</div>
      </form>
    </dialog>
  );
}
