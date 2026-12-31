import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, X } from "lucide-react";
import { ApiError, submitLink, type SavedLink } from "../lib/api";
import { titleOf } from "../lib/format";

export default function SaveForm({ onSaved }: { onSaved: () => void }) {
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<SavedLink | null>(null);
  const [error, setError] = useState<{ text: string; id?: number } | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setSaving(true);
    setError(null);
    setSaved(null);
    try {
      setSaved(await submitLink(url.trim(), notes.trim() || undefined));
      setUrl("");
      setNotes("");
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError({
          text: "This address is already in the archive.",
          id: err.existingId,
        });
      } else {
        setError({
          text: `The link was not saved. ${err instanceof Error ? err.message : ""}`,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="save-heading">
      <h1 id="save-heading" className="text-3xl font-semibold text-balance">
        Paste a link to file it
      </h1>
      <p className="mt-2 text-text-muted">
        We read the page title and description, so you can search for it later.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="url" className="text-sm font-semibold">
            Web address
          </label>
          <input
            id="url"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://"
            className="field mt-1"
          />
        </div>
        <div>
          <label htmlFor="notes" className="text-sm font-semibold">
            Note (optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            aria-describedby="notes-help"
            className="field mt-1 resize-y"
          />
          <p id="notes-help" className="mt-1 text-sm text-text-muted">
            Anyone who can open this site can read your notes.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || !url.trim()}
          className="btn btn-primary w-full"
        >
          {saving && (
            <Loader2 size={20} strokeWidth={1.5} aria-hidden="true" className="animate-spin" />
          )}
          {saving ? "Reading the page" : "Save link"}
        </button>
      </form>

      <div aria-live="polite">
        {error && (
          <div className="mt-4 rounded-lg border border-danger-strong bg-danger-subtle px-4 py-3 text-sm">
            <p>{error.text}</p>
            {error.id && (
              <Link
                to={`/links/${error.id}`}
                className="inline-flex min-h-11 items-center font-semibold underline"
              >
                Open the saved link
              </Link>
            )}
          </div>
        )}
        {saved && (
          <div className="mt-4 flex animate-enter items-start gap-2 rounded-lg border border-success-strong bg-success-subtle py-1 pl-4 pr-1 text-sm">
            <div className="min-w-0 flex-1 py-2">
              <p className="font-semibold text-success-strong">Link saved</p>
              <p className="mt-1 line-clamp-3 wrap-anywhere">{titleOf(saved)}</p>
              <Link
                to={`/links/${saved.id}`}
                className="inline-flex min-h-11 items-center font-semibold underline"
              >
                Open the saved link
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setSaved(null)}
              aria-label="Dismiss"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-surface"
            >
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
