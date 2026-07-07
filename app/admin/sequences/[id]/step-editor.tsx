"use client";

import { useState } from "react";

// Form + live preview for a sequence step. Posts as a plain HTML form; the
// preview pane re-renders the body HTML as you type, with sample names so
// you can see personalization tags in place.
export function StepEditor({
  action,
  submitLabel,
  defaults,
}: {
  action: string;
  submitLabel: string;
  defaults?: { delayDays: number; subject: string; bodyHtml: string };
}) {
  const [body, setBody] = useState(defaults?.bodyHtml ?? "");

  const previewHtml = body
    .replace(/\{\{\s*first_name\s*\}\}/gi, "Jane")
    .replace(/\{\{\s*last_name\s*\}\}/gi, "Doe");

  return (
    <form action={action} method="post" className="grid gap-4">
      {defaults && <input type="hidden" name="_action" value="update" />}
      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Delay (days)</label>
          <input
            type="number"
            name="delayDays"
            min={0}
            max={365}
            required
            defaultValue={defaults?.delayDays ?? 0}
            className="field"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Subject</label>
          <input
            type="text"
            name="subject"
            required
            maxLength={300}
            defaultValue={defaults?.subject ?? ""}
            className="field"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Email body <span className="muted font-normal">(basic HTML OK)</span>
          </label>
          <textarea
            name="bodyHtml"
            required
            rows={10}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="field font-mono text-sm"
            placeholder={"<p>Hi {{first_name}},</p>\n<p>Welcome!</p>"}
          />
          <p className="muted mt-1 text-xs">
            Tags: {"{{first_name}}"} and {"{{last_name}}"} — empty names fall
            back to &ldquo;there&rdquo; at send time.
          </p>
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-semibold">Live preview</span>
          <div
            className="card min-h-[16rem] p-4 text-sm"
            dangerouslySetInnerHTML={{
              __html: previewHtml || "<p class='muted'>Start typing to preview…</p>",
            }}
          />
        </div>
      </div>

      <div>
        <button type="submit" className="btn">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
