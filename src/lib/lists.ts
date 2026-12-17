/** Lists come back either as a plain array or wrapped as { data: [...] }. Accept both. */
export function asList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === "object") {
    const r = res as { data?: unknown; items?: unknown };
    if (Array.isArray(r.data)) return r.data as T[];
    if (Array.isArray(r.items)) return r.items as T[];
  }
  return [];
}

export type PageOf<T> = { items: T[]; page: number; totalPages: number };

/** Same, but also reads page numbers when the API sends them. */
export function asPage<T>(res: unknown): PageOf<T> {
  const r = (res && typeof res === "object" ? res : {}) as { page?: unknown; totalPages?: unknown };
  return {
    items: asList<T>(res),
    page: typeof r.page === "number" ? r.page : 1,
    totalPages: typeof r.totalPages === "number" ? r.totalPages : 1,
  };
}
