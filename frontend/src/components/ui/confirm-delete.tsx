"use client";

import { useId } from "react";
import { createPortal } from "react-dom";
import type { ActionState } from "@/lib/types";
import { BusyLabel } from "@/components/ui/form-bits";
import { TrashIcon } from "@/components/ui/icons";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { useServerCall } from "@/hooks/use-server-call";

/**
 * "Delete …?" with Cancel and Delete. Rendered into <body>, so it can open
 * from inside another sheet's form. Focus starts on Cancel.
 */
export function ConfirmDelete({
  title,
  summary,
  hint,
  onDelete,
  onClose,
}: {
  title: string;
  summary: string;
  hint: string;
  onDelete: () => Promise<ActionState>;
  onClose: () => void;
}) {
  const sheet = useSheet(onClose);
  const remove = useServerCall();
  const id = useId();

  return createPortal(
    <Sheet
      sheet={sheet}
      id={id}
      title={title}
      focus=".wsheet-foot .btn-quiet"
      onSubmit={(e) => {
        e.preventDefault();
        remove.run(onDelete, sheet.close);
      }}
      footer={
        <>
          <button type="button" className="btn btn-quiet" onClick={sheet.close}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-danger is-armed"
            disabled={remove.pending}
            aria-busy={remove.pending || undefined}
            data-busy={remove.pending || undefined}
          >
            <BusyLabel pending={remove.pending} pendingText="Deleting">
              <TrashIcon />
              Delete
            </BusyLabel>
          </button>
        </>
      }
    >
      {remove.error && (
        <p className="form-error" role="alert">
          {remove.error}
        </p>
      )}
      <div className="wsheet-row xconfirm">
        <p className="xconfirm-set">{summary}</p>
        <p className="wsheet-hint">{hint}</p>
      </div>
    </Sheet>,
    document.body,
  );
}
