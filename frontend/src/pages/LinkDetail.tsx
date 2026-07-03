import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Globe,
  ExternalLink,
  Trash2,
  Save,
  Loader2,
  Calendar,
} from "lucide-react";
import { getLink, updateLink, deleteLink, type LinkData } from "../lib/api";

export default function LinkDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [link, setLink] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getLink(id)
      .then((data) => {
        setLink(data);
        setNotes(data.notes || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveNotes = async () => {
    if (!id) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const updated = await updateLink(id, notes);
      setLink(updated);
      setSaveMsg("Notes saved!");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err: any) {
      setSaveMsg(err.message || "Failed to save notes");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteLink(id);
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Failed to delete link");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="text-center py-32">
        <p className="text-red-400">{error || "Link not found"}</p>
        <button
          onClick={() => navigate("/")}
          className="mt-4 text-sm text-cyan-400 hover:text-cyan-300"
        >
          Go back home
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-6">
      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all links
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Thumbnail */}
          {link.thumbnail && (
            <div className="rounded-xl overflow-hidden border border-gray-800/60 bg-gray-900/50">
              <img
                src={link.thumbnail}
                alt={link.title}
                className="w-full max-h-80 object-cover"
              />
            </div>
          )}

          {/* Title & metadata */}
          <div className="rounded-2xl border border-gray-800/60 bg-gray-900/50 backdrop-blur-sm p-6 space-y-4">
            <h1 className="text-2xl font-bold text-gray-100 leading-tight">
              {link.title || "Untitled"}
            </h1>

            {link.site_name && (
              <span className="inline-flex items-center gap-1.5 text-sm text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full">
                <ExternalLink className="w-4 h-4" />
                {link.site_name}
              </span>
            )}

            {/* URL */}
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 break-all"
            >
              <Globe className="w-4 h-4 flex-shrink-0" />
              {link.url}
              <ExternalLink className="w-3 h-3" />
            </a>

            {/* Description */}
            {link.description && (
              <p className="text-gray-300 leading-relaxed">
                {link.description}
              </p>
            )}

            {/* Date */}
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Calendar className="w-3.5 h-3.5" />
              Archived {formatDate(link.created_at)}
            </div>
          </div>

          {/* Tags & Categories */}
          <div className="rounded-2xl border border-gray-800/60 bg-gray-900/50 backdrop-blur-sm p-6 space-y-4">
            {link.tags && link.tags.length > 0 && (
              <div>
                <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {link.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-sm bg-gray-800 text-gray-300 px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {link.categories && link.categories.length > 0 && (
              <div>
                <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {link.categories.map((cat) => (
                    <span
                      key={cat}
                      className="text-sm bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/20"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Notes */}
          <div className="rounded-2xl border border-gray-800/60 bg-gray-900/50 backdrop-blur-sm p-5 space-y-3">
            <h3 className="text-sm font-medium text-gray-400">Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add your notes here..."
              rows={6}
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/60 resize-none"
            />
            <button
              onClick={handleSaveNotes}
              disabled={saving}
              className="w-full px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? "Saving..." : "Save Notes"}
            </button>
            {saveMsg && (
              <p
                className={`text-xs text-center ${
                  saveMsg === "Notes saved!"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {saveMsg}
              </p>
            )}
          </div>

          {/* Delete */}
          <div className="rounded-2xl border border-red-900/30 bg-red-950/20 backdrop-blur-sm p-5 space-y-3">
            <h3 className="text-sm font-medium text-red-400">Danger Zone</h3>
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-600/30 text-red-400 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Link
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-red-400/80">
                  Are you sure? This cannot be undone.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium text-xs transition-all duration-200 flex items-center justify-center gap-1"
                  >
                    {deleting ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      "Confirm"
                    )}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg font-medium text-xs transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}