import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import type { LinkData } from "../lib/api";
import { formatDate, hostOf, titleOf } from "../lib/format";
import Thumb from "./Thumb";

export default function LinkRow({ link }: { link: LinkData }) {
  const title = titleOf(link);
  const site = link.site_name || hostOf(link.url);
  // A tag that repeats the site name adds nothing here.
  const tags = link.tags.filter((t) => t !== site);

  return (
    <li className="relative flex items-start gap-4 border-b border-border px-4 py-4 transition-colors duration-fast last:border-b-0 hover:bg-bg md:px-6">
      <Thumb link={link} className="hidden h-16 w-24 shrink-0 sm:flex" />
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-3 wrap-anywhere text-base font-semibold">
          {/* The link covers the whole row. */}
          <Link
            to={`/links/${link.id}`}
            className="after:absolute after:inset-0 hover:text-primary"
          >
            {title}
          </Link>
        </h3>
        {link.description && (
          <p className="mt-1 line-clamp-2 wrap-anywhere text-sm text-text-muted">
            {link.description}
          </p>
        )}
        {link.notes && (
          <p className="mt-2 line-clamp-2 wrap-anywhere text-sm">
            <span className="font-semibold">Note:</span> {link.notes}
          </p>
        )}
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-muted">
          <span className="wrap-anywhere">{site}</span>
          <time dateTime={link.created_at}>{formatDate(link.created_at)}</time>
          {tags.length > 0 && <span>{tags.join(", ")}</span>}
          {link.categories.length > 0 && (
            <span>{link.categories.join(", ")}</span>
          )}
        </p>
      </div>
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${title} in a new tab`}
        className="relative z-10 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-fast hover:bg-primary-subtle hover:text-primary-active"
      >
        <ExternalLink size={20} strokeWidth={1.5} aria-hidden="true" />
      </a>
    </li>
  );
}
