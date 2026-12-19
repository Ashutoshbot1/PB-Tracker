"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export type DragState = {
  id: number;
  from: number;
  over: number;
  /** How far the dragged item has moved, in px. */
  dy: number;
  /** Page y of the pointer when the drag began. */
  startY: number;
  /** Item height plus the gap: the distance between two slots. */
  step: number;
  /** Dropped: the item is gliding into its slot before the list reorders. */
  settling?: boolean;
};

type Press = {
  id: number;
  index: number;
  x: number;
  y: number;
  pointerId: number;
  mouse: boolean;
  item: HTMLElement;
  timer?: number;
};

/** Where a press landed: on a grip (drag at once), elsewhere draggable, or not ours. */
export type PressKind = "grip" | "press" | null;

const MOUSE_SLOP = 6;
const TOUCH_SLOP = 10;
const HOLD_MS = 280;
const EDGE = 70;
/** Matches the settle transition in CSS. */
const SETTLE_MS = 200;

/**
 * Drag to reorder a vertical list. A press is a tap until it becomes a drag:
 * a mouse moves a few pixels, a finger holds still for a moment (a finger
 * that moves first is scrolling the page). A grip drags at once.
 *
 * The drag renders before anything is measured, so a list can change how it
 * looks while dragging (shrink its items) and the dragged item stays under
 * the pointer. Dropping calls `onDrop(from, to)`.
 */
export function useDragSort<L extends HTMLElement, I extends HTMLElement>({
  count,
  gap,
  disabled,
  pressKind,
  onDrop,
}: {
  count: number;
  gap: number;
  disabled: boolean;
  pressKind: (target: HTMLElement) => PressKind;
  onDrop: (from: number, to: number) => void;
}) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const press = useRef<Press | null>(null);
  const active = useRef(false);
  const justDragged = useRef(false);
  const listRef = useRef<L>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    // Once a finger drag starts, the page must not scroll under it.
    const stop = (e: TouchEvent) => {
      if (active.current) e.preventDefault();
    };
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, []);

  useEffect(() => () => window.clearTimeout(press.current?.timer), []);

  function endPress() {
    window.clearTimeout(press.current?.timer);
    press.current = null;
  }

  function begin(p: Press, clientY: number) {
    endPress();
    if (!p.item.isConnected) return;
    try {
      p.item.setPointerCapture(p.pointerId);
    } catch {
      return; // The pointer is already gone.
    }
    active.current = true;
    const before = p.item.getBoundingClientRect().top;
    // Render the dragging look first, then keep the item under the pointer.
    flushSync(() => setDrag({ id: p.id, from: p.index, over: p.index, dy: 0, startY: 0, step: 0 }));
    const shift = p.item.getBoundingClientRect().top - before;
    if (shift) window.scrollBy(0, shift);
    setDrag({
      id: p.id,
      from: p.index,
      over: p.index,
      dy: 0,
      startY: clientY + window.scrollY,
      step: p.item.offsetHeight + gap,
    });
  }

  function finish(drop: boolean) {
    endPress();
    if (!drag || drag.settling) return;
    active.current = false;
    justDragged.current = true;
    window.setTimeout(() => (justDragged.current = false), 0);
    const { from, over, step } = drag;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!step || reduce) {
      setDrag(null);
      if (drop && over !== from) onDrop(from, over);
      return;
    }
    // Glide into the slot (or back home on cancel) while the list still has
    // its dragging look; then reorder and end the drag in one render.
    const to = drop ? over : from;
    setDrag({ ...drag, over: to, dy: (to - from) * step, settling: true });
    window.setTimeout(() => {
      setDrag(null);
      if (to !== from) onDrop(from, to);
    }, SETTLE_MS);
  }

  function itemProps(id: number, index: number): React.HTMLAttributes<I> {
    return {
      onPointerDown(e) {
        if (disabled || count < 2 || e.button !== 0 || drag) return;
        // A popup opened from this item (its videos, say) still passes its
        // presses up through the item. A long press there is for its own
        // inputs (paste, select), never a drag of the item behind it.
        const popup = (e.target as HTMLElement).closest("dialog");
        if (popup && !popup.contains(e.currentTarget)) return;
        const kind = pressKind(e.target as HTMLElement);
        if (!kind) return;
        // Inner lists have their own drag; this press is theirs.
        e.stopPropagation();
        const p: Press = {
          id,
          index,
          x: e.clientX,
          y: e.clientY,
          pointerId: e.pointerId,
          mouse: e.pointerType === "mouse",
          item: e.currentTarget,
        };
        if (kind === "grip") {
          e.preventDefault();
          begin(p, e.clientY);
          return;
        }
        endPress();
        press.current = p;
        if (!p.mouse) p.timer = window.setTimeout(() => press.current === p && begin(p, p.y), HOLD_MS);
      },
      onPointerMove(e) {
        if (drag) {
          if (!drag.step || drag.settling) return;
          // Near the top or bottom edge, scroll so long lists can be reached.
          if (e.clientY < EDGE) window.scrollBy(0, -12);
          else if (e.clientY > window.innerHeight - EDGE) window.scrollBy(0, 12);
          const min = -drag.from * drag.step;
          const max = (count - 1 - drag.from) * drag.step;
          const dy = Math.min(max, Math.max(min, e.clientY + window.scrollY - drag.startY));
          setDrag({ ...drag, dy, over: drag.from + Math.round(dy / drag.step) });
          return;
        }
        const p = press.current;
        if (!p || p.pointerId !== e.pointerId) return;
        const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y);
        if (p.mouse && moved > MOUSE_SLOP) begin(p, p.y);
        else if (!p.mouse && moved > TOUCH_SLOP) endPress();
      },
      onPointerUp() {
        finish(true);
      },
      onPointerCancel() {
        finish(false);
      },
      onContextMenu(e) {
        // A long press is a drag, not the phone's menu.
        if (!disabled && pressKind(e.target as HTMLElement)) e.preventDefault();
      },
    };
  }

  /** The y offset for item `i`: the dragged one follows the pointer, the rest make room. */
  function offset(i: number): number {
    if (!drag || !drag.step) return 0;
    if (i === drag.from) return drag.dy;
    if (drag.from < drag.over && i > drag.from && i <= drag.over) return -drag.step;
    if (drag.over < drag.from && i >= drag.over && i < drag.from) return drag.step;
    return 0;
  }

  return {
    drag,
    listRef,
    itemProps,
    offset,
    /** True for the click that a drop sends; skip it. */
    wasDrag: () => justDragged.current,
  };
}

/** Moves one item and returns the new order. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
