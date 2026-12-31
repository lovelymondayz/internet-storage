import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Loader2, Trash2 } from "lucide-react";
import Thumb from "../components/Thumb";
import {
  ApiError,
  deleteLink,
  getLink,
  updateLink,
  type LinkData,
} from "../lib/api";
import { formatDateTime, hostOf, titleOf } from "../lib/format";

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:text-primary-active hover:underline"
    >
      <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
      All links
    </Link>
  );
}

export default function LinkDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [link, setLink] = useState<LinkData | null>(null);
  const [loadError, setLoadError] = useState<"" | "missing" | "failed">("");

  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deleteButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!id) return;
    let current = true;
    setLink(null);
    setLoadError("");
    getLink(id)
      .then((data) => {
        if (!current) return;
        setLink(data);
        setNotes(data.notes || "");
      })
      .catch((err) => {
        if (!current) return;
        setLoadError(
          err instanceof ApiError && err.status === 404 ? "missing" : "failed",
        );
      });
    return () => {
      current = false;
    };
  }, [id]);

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateLink(id, notes);
      setLink((prev) => prev && { ...prev, notes });
      setSaveMsg({ ok: true, text: "Note saved" });
    } catch {
      setSaveMsg({ ok: false, text: "The note was not saved. Try again." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteLink(id);
      navigate("/");
    } catch {
      setDeleteError("The link was not deleted. Try again.");
      setDeleting(false);
    }
  };

  if (loadError) {
    return (
      <div>
        <BackLink />
        <h1 className="mt-4 text-3xl font-semibold">
          {loadError === "missing"
            ? "This link is not in the archive"
            : "The link did not load"}
        </h1>
        <p className="mt-2 text-text-muted">
          {loadError === "missing"
            ? "It may have been deleted."
            : "The archive did not answer. Reload the page to try again."}
        </p>
      </div>
    );
  }

  if (!link) {
    return (
      <div role="status">
        <span className="sr-only">Loading the link</span>
        <div className="mt-16 h-64 animate-pulse rounded-xl bg-surface-alt" />
      </div>
    );
  }

  const facts: [string, string][] = [
    ["Site", link.site_name || hostOf(link.url)],
    ["Saved", formatDateTime(link.created_at)],
  ];
  if (link.tags.length) facts.push(["Tags", link.tags.join(", ")]);

  return (
    <div>
      <BackLink />

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <article className="min-w-0 lg:col-span-2">
          <div className="flex gap-1 overflow-hidden" aria-label="Category" role="group">
            {(link.categories.length ? link.categories : ["Other"]).map(
              (category, i) => (
                <span
                  key={category}
                  className={`index-tab ${i === 0 ? "index-tab-front" : "index-tab-back"}`}
                >
                  {category}
                </span>
              ),
            )}
          </div>
          <div className="sheet rounded-tr-xl p-4 md:p-8">
            <h1 className="wrap-anywhere text-2xl font-semibold md:text-3xl">
              {titleOf(link)}
            </h1>
            {link.description && (
              <p className="mt-4 max-w-prose whitespace-pre-line wrap-anywhere">
                {link.description}
              </p>
            )}
            <Thumb
              link={link}
              letter={false}
              className="mt-6 h-48 w-full md:h-72"
            />

            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-6 w-full sm:w-auto"
            >
              Open the page
              <ExternalLink size={20} strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">(new tab)</span>
            </a>
            <p className="mt-2 wrap-anywhere text-sm text-text-muted">{link.url}</p>

            <dl className="mt-6 border-t border-border">
              {facts.map(([name, value]) => (
                <div
                  key={name}
                  className="flex gap-4 border-b border-border py-3 text-sm last:border-b-0 last:pb-0"
                >
                  <dt className="w-16 shrink-0 text-text-muted">{name}</dt>
                  <dd className="min-w-0 wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>

        <div className="lg:pt-11">
          <form onSubmit={handleSaveNotes}>
            <label htmlFor="notes" className="text-lg font-semibold">
              Note
            </label>
            <textarea
              id="notes"
              rows={6}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setSaveMsg(null);
              }}
              aria-describedby="notes-help"
              className="field mt-2 resize-y"
            />
            <p id="notes-help" className="mt-1 text-sm text-text-muted">
              Anyone who can open this site can read it.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={saving} className="btn btn-outline">
                {saving && (
                  <Loader2 size={20} strokeWidth={1.5} aria-hidden="true" className="animate-spin" />
                )}
                {saving ? "Saving" : "Save note"}
              </button>
              <p
                role="status"
                className={`text-sm ${saveMsg?.ok ? "text-success-strong" : "text-danger-strong"}`}
              >
                {saveMsg?.text}
              </p>
            </div>
          </form>

          <div className="mt-8 border-t border-border pt-6">
            {!confirming ? (
              <button
                ref={deleteButton}
                type="button"
                onClick={() => setConfirming(true)}
                className="btn btn-danger"
              >
                <Trash2 size={20} strokeWidth={1.5} aria-hidden="true" />
                Delete link
              </button>
            ) : (
              <div role="group" aria-labelledby="delete-question">
                <p id="delete-question" className="font-semibold">
                  Delete this link and its note?
                </p>
                <p className="mt-1 text-sm text-text-muted">
                  You cannot undo this.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="btn btn-danger"
                  >
                    {deleting ? "Deleting" : "Delete"}
                  </button>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => {
                      setConfirming(false);
                      setDeleteError("");
                      requestAnimationFrame(() => deleteButton.current?.focus());
                    }}
                    className="btn btn-outline"
                  >
                    Keep it
                  </button>
                </div>
                {deleteError && (
                  <p role="alert" className="mt-2 text-sm text-danger-strong">
                    {deleteError}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
