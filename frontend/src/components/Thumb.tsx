import { useState } from "react";
import type { LinkData } from "../lib/api";
import { hostOf } from "../lib/format";

/**
 * The page's own picture. The archive stores its address, not the file, so it
 * can disappear. The first letter of the site takes its place.
 */
export default function Thumb({
  link,
  className = "",
  letter = true,
}: {
  link: Pick<LinkData, "url" | "thumbnail">;
  className?: string;
  /** False: show nothing when there is no picture. */
  letter?: boolean;
}) {
  const [failed, setFailed] = useState("");

  if (link.thumbnail && failed !== link.thumbnail) {
    return (
      <img
        src={link.thumbnail}
        alt=""
        loading="lazy"
        onError={() => setFailed(link.thumbnail ?? "")}
        className={`rounded-md border border-border bg-surface-alt object-cover ${className}`}
      />
    );
  }
  if (!letter) return null;
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center rounded-md bg-primary-subtle text-2xl font-semibold uppercase text-primary-active ${className}`}
    >
      {hostOf(link.url).charAt(0)}
    </span>
  );
}
