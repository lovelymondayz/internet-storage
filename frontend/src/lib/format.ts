import { parseDate, type LinkData } from "./api";

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Pages without a title are listed by their address. */
export function titleOf(link: Pick<LinkData, "title" | "url">): string {
  return link.title || link.url.replace(/^https?:\/\/(www\.)?/, "");
}

export function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(value: string): string {
  return parseDate(value).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function monthOf(value: string): string {
  return parseDate(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });
}
