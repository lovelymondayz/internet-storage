const BASE = "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Set on 409: the record that already holds this URL. */
    readonly existingId?: number,
  ) {
    super(message);
  }
}

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(
      err.error || `Request failed with status ${res.status}`,
      res.status,
      err.id,
    );
  }
  return res.json();
}

export interface LinkData {
  id: number;
  url: string;
  title: string | null;
  description: string | null;
  thumbnail: string | null;
  site_name: string | null;
  tags: string[];
  categories: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

/** POST /links answers without the notes and the timestamps. */
export type SavedLink = Omit<LinkData, "notes" | "created_at" | "updated_at">;

export interface LinksResponse {
  links: LinkData[];
  total: number;
}

export interface TagCount {
  id: number;
  name: string;
  link_count: number;
}

export interface CategoryCount {
  id: number;
  name: string;
  link_count: number;
}

export function submitLink(
  url: string,
  notes?: string,
): Promise<SavedLink> {
  return request<SavedLink>("/links", {
    method: "POST",
    body: JSON.stringify({ url, notes }),
  });
}

/**
 * The backend hands the query to SQLite FTS5, where a hyphen and the uppercase
 * words AND, OR, NOT are operators and end in a 500. Matching ignores case and
 * splits on hyphens anyway, so this changes no results.
 */
function toFtsQuery(q: string): string {
  return q.toLowerCase().replace(/-/g, " ").trim();
}

export function getLinks(
  q?: string,
  tag?: string,
  category?: string,
  limit?: number,
  offset?: number,
): Promise<LinksResponse> {
  // Only ASCII letters and digits reach the index; without any, it fails.
  if (q && !/\w/.test(q)) return Promise.resolve({ links: [], total: 0 });
  const params = new URLSearchParams();
  if (q) params.set("q", toFtsQuery(q));
  if (tag) params.set("tag", tag);
  if (category) params.set("category", category);
  if (limit !== undefined) params.set("limit", String(limit));
  if (offset !== undefined) params.set("offset", String(offset));
  const qs = params.toString();
  return request<LinksResponse>(`/links${qs ? `?${qs}` : ""}`);
}

export function getLink(id: string): Promise<LinkData> {
  return request<LinkData>(`/links/${id}`);
}

export function deleteLink(id: string): Promise<void> {
  return request<void>(`/links/${id}`, { method: "DELETE" });
}

export function updateLink(
  id: string,
  notes: string,
): Promise<{ updated: boolean }> {
  return request<{ updated: boolean }>(`/links/${id}`, {
    method: "PUT",
    body: JSON.stringify({ notes }),
  });
}

export function getTags(): Promise<TagCount[]> {
  return request<TagCount[]>("/tags");
}

export function getCategories(): Promise<CategoryCount[]> {
  return request<CategoryCount[]>("/categories");
}

/** SQLite stores UTC without a zone, which browsers would read as local time. */
export function parseDate(value: string): Date {
  return new Date(value.replace(" ", "T") + "Z");
}
