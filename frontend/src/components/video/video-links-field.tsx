"use client";

import { useState, type KeyboardEvent } from "react";
import { isHttpUrl, LIMITS } from "@/lib/form";
import { videoHost, videoThumb } from "@/lib/video";
import type { ActionState } from "@/lib/types";
import { FieldError, fieldProps } from "@/components/ui/form-bits";
import { CheckIcon, PencilIcon, TrashIcon, XIcon } from "@/components/ui/icons";

/**
 * Exercise reference videos inside a form. Saved links are listed with edit
 * and delete; under them there is always one empty link input. Typing in it
 * shows a tick (keep it) and an X (clear it). A kept link joins the list and a
 * fresh input appears. Everything, a typed but unkept link included, goes to
 * the server in one hidden `videoUrls` field.
 */
export function VideoLinksField({
  id,
  state,
  initial = [],
}: {
  id: string;
  state: ActionState;
  initial?: string[];
}) {
  const [urls, setUrls] = useState<string[]>(initial);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string | null>(null);
  /** Counts failed keeps, so the same message shakes again on each one. */
  const [tries, setTries] = useState(0);
  const [editing, setEditing] = useState<{ index: number; value: string; error: string | null } | null>(null);
  const full = urls.length >= LIMITS.videoUrls;
  const newId = `${id}-video`;
  const serverError = state.fieldErrors?.videoUrls;

  function check(value: string): string | null {
    if (!isHttpUrl(value)) return "Paste the full link, starting with https://";
    return null;
  }

  function keepDraft() {
    const value = draft.trim();
    if (!value) return;
    const error = check(value);
    if (error) {
      setDraftError(error);
      setTries((n) => n + 1);
      return;
    }
    setUrls((list) => [...list, value]);
    setDraft("");
    setDraftError(null);
  }

  function keepEdit() {
    if (!editing) return;
    const value = editing.value.trim();
    if (!value) {
      setUrls((list) => list.filter((_, i) => i !== editing.index));
      setEditing(null);
      return;
    }
    const error = check(value);
    if (error) {
      setEditing({ ...editing, error });
      setTries((n) => n + 1);
      return;
    }
    setUrls((list) => list.map((url, i) => (i === editing.index ? value : url)));
    setEditing(null);
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>, keep: () => void, cancel: () => void) {
    if (event.key === "Enter") {
      event.preventDefault();
      keep();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    }
  }

  const sent = [...urls, ...(draft.trim() ? [draft.trim()] : [])].join("\n");

  return (
    <div className="wsheet-row">
      <label className="wsheet-label" htmlFor={full ? undefined : newId}>
        Exercise reference videos <span className="wsheet-optional">optional</span>
      </label>

      <ul className="vlinks">
        {urls.map((url, index) =>
          editing?.index === index ? (
            <li key={index} className="vlink-edit">
              <div className="vlink-input">
                <input
                  className="wsheet-input"
                  type="url"
                  inputMode="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={editing.value}
                  onChange={(e) => setEditing({ ...editing, value: e.target.value, error: null })}
                  onKeyDown={(e) => onKey(e, keepEdit, () => setEditing(null))}
                  aria-label={`Video ${index + 1} link`}
                  aria-invalid={editing.error ? true : undefined}
                  autoFocus
                />
                <button type="button" className="vlink-btn is-keep" onClick={keepEdit} aria-label="Keep this link">
                  <CheckIcon />
                </button>
                <button type="button" className="vlink-btn" onClick={() => setEditing(null)} aria-label="Cancel">
                  <XIcon />
                </button>
              </div>
              {editing.error && (
                <p key={tries} className="field-error" role="alert">
                  {editing.error}
                </p>
              )}
            </li>
          ) : (
            <li key={index} className="vlink">
              <VlinkThumb url={url} />
              <span className="vlink-text">
                <span className="vlink-title">Video {index + 1}</span>
                <span className="vlink-url">{url.replace(/^https?:\/\/(www\.)?/, "")}</span>
              </span>
              <button
                type="button"
                className="vlink-btn is-edit"
                onClick={() => setEditing({ index, value: url, error: null })}
                aria-label={`Edit video ${index + 1}`}
              >
                <PencilIcon />
              </button>
              <button
                type="button"
                className="vlink-btn is-danger"
                onClick={() => {
                  setUrls((list) => list.filter((_, i) => i !== index));
                  setEditing(null);
                }}
                aria-label={`Delete video ${index + 1}`}
              >
                <TrashIcon />
              </button>
            </li>
          ),
        )}

        {!full && (
          <li className="vlink-new">
            <div className="vlink-input">
              <input
                id={newId}
                data-field="videoUrls"
                className="wsheet-input"
                type="url"
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="https://youtube.com/…"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setDraftError(null);
                }}
                onKeyDown={(e) =>
                  onKey(e, keepDraft, () => {
                    setDraft("");
                    setDraftError(null);
                  })
                }
                {...fieldProps(state, "videoUrls", newId)}
                aria-invalid={draftError || serverError ? true : undefined}
              />
              {draft && (
                <>
                  <button type="button" className="vlink-btn is-keep" onClick={keepDraft} aria-label="Keep this link">
                    <CheckIcon />
                  </button>
                  <button
                    type="button"
                    className="vlink-btn is-danger"
                    onClick={() => {
                      setDraft("");
                      setDraftError(null);
                    }}
                    aria-label="Clear this link"
                  >
                    <TrashIcon />
                  </button>
                </>
              )}
            </div>
            {draftError ? (
              <p key={tries} className="field-error" id={`${newId}-error`} role="alert">
                {draftError}
              </p>
            ) : (
              <FieldError state={state} field="videoUrls" id={newId} />
            )}
          </li>
        )}
      </ul>

      <p className="wsheet-hint">
        You can paste any YouTube video link here.
        {full ? ` That's the most, ${LIMITS.videoUrls} videos.` : ""}
      </p>
      <input type="hidden" name="videoUrls" value={sent} />
    </div>
  );
}

function VlinkThumb({ url }: { url: string }) {
  const thumb = videoThumb(url);
  return (
    <span className="vlink-thumb" aria-hidden>
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" loading="lazy" />
      ) : (
        <span>{videoHost(url).slice(0, 2)}</span>
      )}
    </span>
  );
}
