"use client";

import { useCallback, useId, useState } from "react";
import { updateExercise } from "@/app/actions/workouts";
import { isHttpUrl, LIMITS } from "@/lib/form";
import { idleState, type ActionState, type Exercise } from "@/lib/types";
import { videoHost, videoThumb, youtubeId, type VideoInfo } from "@/lib/video";
import { ConfirmDelete } from "@/components/ui/confirm-delete";
import { BusyLabel } from "@/components/ui/form-bits";
import { CheckIcon, PencilIcon, PlayIcon, PlusIcon, TrashIcon, XIcon } from "@/components/ui/icons";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { VideoPlayer } from "@/components/video/video-player";
import { useServerCall } from "@/hooks/use-server-call";

type VideoProps = {
  workoutId: number;
  exercise: Exercise;
  videos: Record<string, VideoInfo>;
  readOnly: boolean;
};

/** "Videos 3" (or "Add video" when there are none) in a card's header; opens the videos sheet. */
export function VideosButton(props: VideoProps) {
  const [open, setOpen] = useState(false);
  const count = (props.exercise.videoUrls ?? []).filter(isHttpUrl).length;
  if (count === 0 && props.readOnly) return null;

  return (
    <>
      <button type="button" className="xcard-videos-btn" onClick={() => setOpen(true)}>
        {count > 0 ? (
          <>
            <PlayIcon />
            Videos {count}
          </>
        ) : (
          <>
            <PlusIcon />
            Add video
          </>
        )}
      </button>
      {open && <VideosSheet {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Saves the exercise with a new list of links; the name stays as it is. */
function saveUrls(workoutId: number, exercise: Exercise, urls: string[]): Promise<ActionState> {
  const data = new FormData();
  data.set("title", exercise.title);
  data.set("videoUrls", urls.join("\n"));
  return updateExercise(workoutId, exercise.id, idleState, data);
}

function VideosSheet({ workoutId, exercise, videos, readOnly, onClose }: VideoProps & { onClose: () => void }) {
  const sheet = useSheet(onClose);
  const id = useId();
  const urls = (exercise.videoUrls ?? []).filter(isHttpUrl);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string | null>(null);
  /** Counts failed adds, so the same message shakes again on each one. */
  const [tries, setTries] = useState(0);
  const add = useServerCall();
  const full = urls.length >= LIMITS.videoUrls;

  /** Adds the typed link; with `thenClose`, closes the sheet once it is saved. */
  function submitNew(thenClose = false) {
    const url = draft.trim();
    if (!url) return;
    if (!isHttpUrl(url)) {
      setDraftError("Paste the full link, starting with https://");
      setTries((n) => n + 1);
      return;
    }
    setDraftError(null);
    add.run(
      () => saveUrls(workoutId, exercise, [...urls, url]),
      () => {
        setDraft("");
        if (thenClose) sheet.close();
      },
    );
  }

  // A link typed but not yet added is saved by the footer button too.
  const unsaved = !readOnly && !full && draft.trim() !== "";

  return (
    <Sheet
      sheet={sheet}
      id={id}
      title={`${exercise.title} videos`}
      focus={readOnly || full ? undefined : `#${CSS.escape(`${id}-new`)}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!readOnly && !full) submitNew();
      }}
      fullOnPhone
      footer={
        <>
          {!readOnly && (
            <button type="button" className="btn btn-quiet btn-sm" onClick={sheet.close}>
              Cancel
            </button>
          )}
          <button
            type="button"
            className="btn btn-accent btn-sm vdone"
            disabled={add.pending}
            aria-busy={add.pending || undefined}
            data-busy={add.pending || undefined}
            onClick={() => (unsaved ? submitNew(true) : sheet.close())}
          >
            <BusyLabel pending={add.pending} pendingText="Saving">
              {unsaved ? "Save" : "Done"}
            </BusyLabel>
          </button>
        </>
      }
    >
      {urls.length === 0 ? (
        <p className="vempty">Add an exercise video to watch before your sets.</p>
      ) : (
        <ul className="vlist">
          {urls.map((url, i) => (
            <VideoCard
              key={`${url}-${i}`}
              index={i}
              url={url}
              info={videos[url]}
              readOnly={readOnly}
              onSave={(next) => saveUrls(workoutId, exercise, urls.map((u, j) => (j === i ? next : u)))}
              onDelete={() =>
                saveUrls(
                  workoutId,
                  exercise,
                  urls.filter((_, j) => j !== i),
                )
              }
            />
          ))}
        </ul>
      )}

      {!readOnly && (
        <div className="wsheet-row">
          <label className="wsheet-label" htmlFor={full ? undefined : `${id}-new`}>
            Add a reference video
          </label>
          {full ? (
            <p className="wsheet-hint">
              That&apos;s the most for one exercise ({LIMITS.videoUrls}). Delete one to add another.
            </p>
          ) : (
            <>
              <div className="vlink-input">
                <input
                  id={`${id}-new`}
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
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && draft) {
                      e.preventDefault();
                      e.stopPropagation();
                      setDraft("");
                      setDraftError(null);
                    }
                  }}
                  aria-invalid={draftError || add.error ? true : undefined}
                  aria-describedby={draftError || add.error ? `${id}-new-error` : undefined}
                />
                {draft && (
                  <>
                    <button
                      type="submit"
                      className="vlink-btn is-keep"
                      disabled={add.pending}
                      aria-busy={add.pending || undefined}
                      aria-label={add.pending ? "Adding" : "Add this video"}
                    >
                      {add.pending ? <span className="spinner" aria-hidden /> : <CheckIcon />}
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
              {(draftError || add.error) && (
                <p key={tries} className="field-error" id={`${id}-new-error`} role="alert">
                  {draftError ?? add.error}
                </p>
              )}
              <p className="wsheet-hint">You can paste any YouTube video link here.</p>
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}

/** One video: thumbnail, title and channel (or the link), then edit and delete. */
function VideoCard({
  index,
  url,
  info,
  readOnly,
  onSave,
  onDelete,
}: {
  index: number;
  url: string;
  info?: VideoInfo;
  readOnly: boolean;
  onSave: (url: string) => Promise<ActionState>;
  onDelete: () => Promise<ActionState>;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(url);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [playing, setPlaying] = useState(false);
  const save = useServerCall();
  const thumb = videoThumb(url);
  const ytId = youtubeId(url);
  const title = info?.title ?? `Video ${index + 1}`;
  const sub = info?.author ? `${info.author} · ${videoHost(url)}` : url.replace(/^https?:\/\/(www\.)?/, "");

  const closePlayer = useCallback(() => setPlaying(false), []);

  function submit() {
    const next = value.trim();
    if (!isHttpUrl(next)) {
      setError("Paste the full link, starting with https://");
      setTries((n) => n + 1);
      return;
    }
    setError(null);
    if (next === url) {
      setEditing(false);
      return;
    }
    save.run(
      () => onSave(next),
      () => setEditing(false),
    );
  }

  if (editing) {
    return (
      <li className="vcard is-editing">
        <div className="vlink-input">
        <input
          className="wsheet-input"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          aria-label={`Link for ${title}`}
          aria-invalid={error || save.error ? true : undefined}
          value={value}
          autoFocus
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            } else if (e.key === "Escape") {
              // Close the edit, not the whole sheet.
              e.preventDefault();
              e.stopPropagation();
              setEditing(false);
            }
          }}
        />
          <button
            type="button"
            className="vlink-btn is-keep"
            onClick={submit}
            disabled={save.pending}
            aria-busy={save.pending || undefined}
            aria-label={save.pending ? "Saving" : "Save this link"}
          >
            {save.pending ? <span className="spinner" aria-hidden /> : <CheckIcon />}
          </button>
          <button type="button" className="vlink-btn" onClick={() => setEditing(false)} aria-label="Cancel">
            <XIcon />
          </button>
        </div>
        {(error || save.error) && (
          <p key={tries} className="field-error" role="alert">
            {error ?? save.error}
          </p>
        )}
      </li>
    );
  }

  return (
    <li className="vcard">
      {ytId ? (
        // YouTube plays right here, full screen; other sites open in a new tab.
        <button
          type="button"
          className="vcard-link"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}`}
        >
        <span className="vcard-thumb" aria-hidden>
          {thumb ? (
            // A small remote thumbnail; next/image would proxy it for nothing.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" />
          ) : null}
          <span className="vcard-play">
            <PlayIcon />
          </span>
        </span>
        <span className="vcard-text">
          <span className="vcard-title">{title}</span>
          <span className="vcard-sub">{sub}</span>
        </span>
        </button>
      ) : (
        <a className="vcard-link" href={url} target="_blank" rel="noopener noreferrer nofollow">
        <span className="vcard-thumb" aria-hidden>
          {thumb ? (
            // A small remote thumbnail; next/image would proxy it for nothing.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" />
          ) : null}
          <span className="vcard-play">
            <PlayIcon />
          </span>
        </span>
        <span className="vcard-text">
          <span className="vcard-title">{title}</span>
          <span className="vcard-sub">{sub}</span>
        </span>
        </a>
      )}
      {!readOnly && (
        <span className="vcard-acts">
          <button
            type="button"
            className="vlink-btn is-edit"
            onClick={() => {
              setValue(url);
              setError(null);
              setEditing(true);
            }}
            aria-label={`Edit link for ${title}`}
          >
            <PencilIcon />
          </button>
          <button
            type="button"
            className="vlink-btn is-danger"
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${title}`}
          >
            <TrashIcon />
          </button>
        </span>
      )}
      {playing && ytId && <VideoPlayer videoId={ytId} title={title} onClose={closePlayer} />}
      {confirming && (
        <ConfirmDelete
          title="Delete this video?"
          summary={title}
          hint="The link is removed from this exercise."
          onDelete={onDelete}
          onClose={() => setConfirming(false)}
        />
      )}
    </li>
  );
}
