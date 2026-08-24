const BASE = "/api";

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
    throw new Error(err.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export interface LinkData {
  id: string;
  url: string;
  title: string;
  description: string;
  thumbnail: string;
  site_name: string;
  tags: string[];
  categories: string[];
  notes: string;
  created_at: string;
  updated_at: string;
}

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
): Promise<LinkData> {
  return request<LinkData>("/links", {
    method: "POST",
    body: JSON.stringify({ url, notes }),
  });
}

export function getLinks(
  q?: string,
  tag?: string,
  category?: string,
  limit?: number,
  offset?: number,
): Promise<LinksResponse> {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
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
): Promise<LinkData> {
  return request<LinkData>(`/links/${id}`, {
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