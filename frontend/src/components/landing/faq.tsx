"use client";

import { useId, useState } from "react";

export type FaqItem = { q: string; a: string };

/**
 * Questions that open and close smoothly, one at a time.
 * Every answer is in the HTML from the start (collapsed to zero height), so
 * search engines read them all. A closed answer is inert, so screen readers
 * and the keyboard skip it until it is opened.
 */
export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();

  return (
    <div className="faq">
      {items.map(({ q, a }, i) => {
        const isOpen = open === i;
        const panelId = `${id}-a${i}`;
        return (
          <div key={q} className="faq-item" data-open={isOpen || undefined}>
            <h3>
              <button
                type="button"
                className="faq-q"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {q}
                <span className="faq-icon" aria-hidden />
              </button>
            </h3>
            <div id={panelId} className="faq-a" inert={!isOpen}>
              <div>
                <p>{a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
