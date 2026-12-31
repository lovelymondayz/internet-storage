import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Search } from "lucide-react";
import IndexTabs from "../components/IndexTabs";
import LinkRow from "../components/LinkRow";
import SaveForm from "../components/SaveForm";
import {
  getCategories,
  getLinks,
  getTags,
  type CategoryCount,
  type LinkData,
  type TagCount,
} from "../lib/api";
import { monthOf } from "../lib/format";

const PAGE_SIZE = 12;
const SEARCH_DELAY = 250;

/** The backend uses one filter at a time, so the page keeps only one. */
type Filter = { q: string; tag: string; category: string };
const NO_FILTER: Filter = { q: "", tag: "", category: "" };

function groupByMonth(links: LinkData[]) {
  const groups: { month: string; links: LinkData[] }[] = [];
  for (const link of links) {
    const month = monthOf(link.created_at);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.links.push(link);
    else groups.push({ month, links: [link] });
  }
  return groups;
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>(NO_FILTER);

  const [links, setLinks] = useState<LinkData[]>([]);
  const [total, setTotal] = useState(0);
  const [archiveSize, setArchiveSize] = useState<number | null>(null);
  const [tags, setTags] = useState<TagCount[]>([]);
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  // Only the newest request may write to the list.
  const requestId = useRef(0);

  const fetchLinks = useCallback(
    async (offset = 0) => {
      const id = ++requestId.current;
      setMoreFailed(false);
      setLoadingMore(offset > 0);
      if (!offset) setStatus("loading");
      try {
        const data = await getLinks(
          filter.q || undefined,
          filter.tag || undefined,
          filter.category || undefined,
          PAGE_SIZE,
          offset,
        );
        if (id !== requestId.current) return;
        // The total ignores tag and category filters, a full page does not.
        const seen = offset + data.links.length;
        setHasMore(
          filter.tag || filter.category
            ? data.links.length === PAGE_SIZE
            : seen < data.total,
        );
        setLinks((prev) => (offset ? [...prev, ...data.links] : data.links));
        setTotal(data.total);
        if (!filter.q) setArchiveSize(data.total);
        setStatus("ready");
      } catch {
        if (id !== requestId.current) return;
        if (offset) setMoreFailed(true);
        else setStatus("error");
      } finally {
        if (id === requestId.current) setLoadingMore(false);
      }
    },
    [filter],
  );

  const fetchFilters = useCallback(async () => {
    try {
      const [tagsData, catsData] = await Promise.all([
        getTags(),
        getCategories(),
      ]);
      setTags(tagsData);
      setCategories(catsData);
    } catch {
      // The list shows its own error. Without counts it still works.
    }
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  useEffect(() => {
    if (search.trim() === filter.q) return;
    const timer = setTimeout(
      () => setFilter({ ...NO_FILTER, q: search.trim() }),
      SEARCH_DELAY,
    );
    return () => clearTimeout(timer);
    // A tab or tag clears the search itself; only typing starts the timer.
  }, [search]);

  const filterBy = (next: Partial<Filter>) => {
    setSearch(next.q ?? "");
    setFilter({ ...NO_FILTER, ...next });
  };

  const count = filter.tag
    ? tags.find((t) => t.name === filter.tag)?.link_count
    : filter.category
      ? categories.find((c) => c.name === filter.category)?.link_count
      : total;

  const filtered = Boolean(filter.q || filter.tag || filter.category);
  const usedTags = tags.filter((t) => t.link_count > 0);

  return (
    <div className="grid gap-12 lg:grid-cols-3">
      <div className="lg:sticky lg:top-8 lg:self-start">
        <SaveForm
          onSaved={() => {
            fetchLinks();
            fetchFilters();
          }}
        />
      </div>

      <section aria-labelledby="list-heading" className="min-w-0 lg:col-span-2">
        <h2 id="list-heading" className="text-2xl font-semibold">
          Your links
        </h2>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="search" className="text-sm font-semibold">
              Search titles, descriptions and notes
            </label>
            <div className="relative mt-1">
              <Search
                size={20}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field pl-10"
              />
            </div>
          </div>
          {usedTags.length > 0 && (
            <div className="sm:w-48">
              <label htmlFor="tag" className="text-sm font-semibold">
                Tag
              </label>
              <select
                id="tag"
                value={filter.tag}
                onChange={(e) => filterBy({ tag: e.target.value })}
                className="field mt-1"
              >
                <option value="">Any tag</option>
                {usedTags.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.link_count})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-6">
          <IndexTabs
            categories={categories}
            total={archiveSize}
            selected={filter.category}
            active={!filter.q && !filter.tag}
            onSelect={(category) => filterBy({ category })}
          />
          <div className="sheet rounded-tr-xl" aria-busy={status === "loading"}>
            <p role="status" className="sr-only">
              {status === "ready" && count !== undefined
                ? `${count} ${count === 1 ? "link" : "links"}`
                : ""}
            </p>

            {status === "error" ? (
              <div className="px-4 py-12 md:px-6">
                <p className="text-lg font-semibold">The links did not load</p>
                <p className="mt-1 text-text-muted">
                  The archive did not answer. Try again in a moment.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    fetchLinks();
                    fetchFilters();
                  }}
                  className="btn btn-outline mt-4"
                >
                  Try again
                </button>
              </div>
            ) : status === "loading" && links.length === 0 ? (
              <div aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex gap-4 border-b border-border px-4 py-4 last:border-b-0 md:px-6"
                  >
                    <div className="hidden h-16 w-24 animate-pulse rounded-md bg-surface-alt sm:block" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 w-2/3 animate-pulse rounded-sm bg-surface-alt" />
                      <div className="h-4 w-full animate-pulse rounded-sm bg-surface-alt" />
                    </div>
                  </div>
                ))}
              </div>
            ) : links.length === 0 ? (
              <div className="px-4 py-12 md:px-6">
                <p className="text-lg font-semibold wrap-anywhere">
                  {filter.q
                    ? `Nothing matches "${filter.q}"`
                    : filtered
                      ? "No links here"
                      : "Nothing filed yet"}
                </p>
                <p className="mt-1 text-text-muted">
                  {filter.q
                    ? "Search looks for whole words: \"book\" does not find \"bookmark\"."
                    : filtered
                      ? "The links in this group may have been deleted."
                      : "Paste a web address in the form and it shows up here."}
                </p>
                {filtered && (
                  <button
                    type="button"
                    onClick={() => filterBy({})}
                    className="btn btn-outline mt-4"
                  >
                    Show all links
                  </button>
                )}
              </div>
            ) : (
              <div
                className={`transition-opacity duration-base ${status === "loading" ? "opacity-60" : ""}`}
              >
                {(filter.q || filter.tag) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2 md:px-6">
                    <p className="text-sm wrap-anywhere">
                      {count} {count === 1 ? "link" : "links"}{" "}
                      {filter.q ? `with "${filter.q}"` : `tagged ${filter.tag}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => filterBy({})}
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline hover:text-primary-active"
                    >
                      Show all links
                    </button>
                  </div>
                )}
                {groupByMonth(links).map((group) => (
                  <section key={group.month} aria-label={group.month}>
                    <p
                      aria-hidden="true"
                      className="border-b border-border bg-surface-alt px-4 py-2 text-xs font-semibold md:px-6"
                    >
                      {group.month}
                    </p>
                    <ul className="border-b border-border">
                      {group.links.map((link) => (
                        <LinkRow key={link.id} link={link} />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>

        {status !== "error" && hasMore && links.length > 0 && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => fetchLinks(links.length)}
              disabled={loadingMore}
              className="btn btn-outline w-full sm:w-auto"
            >
              {loadingMore && (
                <Loader2 size={20} strokeWidth={1.5} aria-hidden="true" className="animate-spin" />
              )}
              {loadingMore ? "Loading" : "Load older links"}
            </button>
            {moreFailed && (
              <p role="alert" className="mt-2 text-sm text-danger-strong">
                The older links did not load. Try again.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
