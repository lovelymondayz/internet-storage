import { useState, useEffect, useCallback, useRef } from "react";
import {
  LinkIcon,
  X,
  Search,
  Loader2,
  ExternalLink,
  Hash,
  Folder,
} from "lucide-react";
import LinkCard from "../components/LinkCard";
import {
  submitLink,
  getLinks,
  getTags,
  getCategories,
  type LinkData,
  type SavedLink,
  type TagCount,
  type CategoryCount,
} from "../lib/api";

const PAGE_SIZE = 12;

export default function HomePage() {
  // URL submission state
  const [urlInput, setUrlInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedLink, setSubmittedLink] = useState<SavedLink | null>(null);
  const [submitError, setSubmitError] = useState("");

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Data state
  const [links, setLinks] = useState<LinkData[]>([]);
  const [total, setTotal] = useState(0);
  const [tags, setTags] = useState<TagCount[]>([]);
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  // Only the newest request may write to the list.
  const requestId = useRef(0);

  const fetchLinks = useCallback(
    async (offset = 0) => {
      const id = ++requestId.current;
      if (!offset) setLoading(true);
      try {
        const data = await getLinks(
          searchQuery || undefined,
          selectedTag || undefined,
          selectedCategory || undefined,
          PAGE_SIZE,
          offset,
        );
        if (id !== requestId.current) return;
        // The total ignores tag and category filters, a full page does not.
        const filtered = !searchQuery && (selectedTag || selectedCategory);
        const seen = offset + data.links.length;
        setHasMore(
          filtered ? data.links.length === PAGE_SIZE : seen < data.total,
        );
        if (offset) {
          setLinks((prev) => [...prev, ...data.links]);
        } else {
          setLinks(data.links);
        }
        setTotal(data.total);
      } catch (err) {
        console.error("Failed to fetch links:", err);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [searchQuery, selectedTag, selectedCategory],
  );

  const fetchFilters = useCallback(async () => {
    try {
      const [tagsData, catsData] = await Promise.all([
        getTags(),
        getCategories(),
      ]);
      setTags(tagsData);
      setCategories(catsData);
    } catch (err) {
      console.error("Failed to fetch filters:", err);
    }
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  // Submit URL
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setSubmitting(true);
    setSubmitError("");
    setSubmittedLink(null);
    try {
      const link = await submitLink(
        urlInput.trim(),
        notesInput.trim() || undefined,
      );
      setSubmittedLink(link);
      setUrlInput("");
      setNotesInput("");
      // Refresh list
      fetchLinks();
      // Refresh filters
      fetchFilters();
    } catch (err: any) {
      setSubmitError(err.message || "Failed to submit link");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadMore = () => {
    setLoadingMore(true);
    fetchLinks(links.length);
  };

  // The backend uses one filter at a time: words first, then tag, then category.
  const filterBy = (next: { q?: string; tag?: string; category?: string }) => {
    setSearchQuery(next.q ?? "");
    setSelectedTag(next.tag ?? "");
    setSelectedCategory(next.category ?? "");
  };

  const count = searchQuery
    ? total
    : selectedTag
      ? (tags.find((t) => t.name === selectedTag)?.link_count ?? 0)
      : selectedCategory
        ? (categories.find((c) => c.name === selectedCategory)?.link_count ?? 0)
        : total;

  return (
    <div className="space-y-8 pt-6">
      {/* URL Submission Section */}
      <section className="rounded-xl border border-gray-800/60 bg-gray-900/50  p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <LinkIcon className="w-5 h-5 text-cyan-400" />
          Archive a Link
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/article"
              className="flex-1 bg-gray-800/80 border border-gray-700/60 rounded-lg px-4 py-3 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/60"
              required
            />
            <button
              type="submit"
              disabled={submitting || !urlInput.trim()}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LinkIcon className="w-4 h-4" />
              )}
              {submitting ? "Archiving..." : "Archive"}
            </button>
          </div>
          <textarea
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            placeholder="Optional notes..."
            rows={2}
            className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/60 resize-none"
          />
        </form>

        {/* Submit error */}
        {submitError && (
          <div className="mt-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
            {submitError}
          </div>
        )}

        {/* Submitted link preview */}
        {submittedLink && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
                Archived Successfully
              </span>
              <button
                onClick={() => setSubmittedLink(null)}
                className="text-gray-500 hover:text-gray-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-4">
              {submittedLink.thumbnail && (
                <img
                  src={submittedLink.thumbnail}
                  alt=""
                  className="w-20 h-14 object-cover rounded-lg flex-shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <h4 className="font-medium text-sm truncate">
                  {submittedLink.title || "Untitled"}
                </h4>
                {submittedLink.description && (
                  <p className="text-xs text-gray-400 line-clamp-2 mt-1">
                    {submittedLink.description}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  {submittedLink.tags?.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Search & Filters */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => filterBy({ q: e.target.value })}
              placeholder="Search links..."
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/60"
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <Folder className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => filterBy({ category: e.target.value })}
              className="appearance-none bg-gray-800/80 border border-gray-700/60 rounded-lg pl-10 pr-8 py-2.5 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/60 min-w-[140px]"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.link_count})
                </option>
              ))}
            </select>
          </div>

          {/* Tag filter */}
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            <select
              value={selectedTag}
              onChange={(e) => filterBy({ tag: e.target.value })}
              className="appearance-none bg-gray-800/80 border border-gray-700/60 rounded-lg pl-10 pr-8 py-2.5 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/60 min-w-[140px]"
            >
              <option value="">All Tags</option>
              {tags.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name} ({t.link_count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-xs text-gray-500">
            {count} {count === 1 ? "link" : "links"} found
          </p>
        )}
      </section>

      {/* Link Grid */}
      <section>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-20">
            <ExternalLink className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">
              No links yet. Paste a URL above to get started.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {links.map((link) => (
                <LinkCard key={link.id} link={link} />
              ))}
            </div>

            {/* Load more */}
            {hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-6 py-2.5 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/60 rounded-lg text-sm text-gray-300 font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
                >
                  {loadingMore ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Load More"
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}