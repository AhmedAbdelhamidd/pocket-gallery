// hooks/useArtworkSearch.ts – the state of the search screen (ViewModel).
// The screen only shows what this hook gives and calls its functions.
//  - search runs after a pause in typing (DEBOUNCE_MS) or at once with the button (D2)
//  - an old request is cancelled when a new one starts (C8)
//  - results come PAGE_SIZE at a time, more with loadMore (D4)
//  - the last search is saved and restored after a restart (Mikko, E3)
import { useEffect, useRef, useState } from "react";
import { Artwork, searchArtworks } from "../api/museum";
import { getSetting, setSetting } from "../db/settings";
import { errorMessage } from "../utils/messages";

export const PAGE_SIZE = 20;
export const DEBOUNCE_MS = 800;

export type SearchStatus = "idle" | "loading" | "success" | "empty" | "error";

function readLastQuery(): string {
  try {
    return getSetting("lastQuery") ?? "";
  } catch {
    return "";
  }
}

export function useArtworkSearch() {
  const [initialQuery] = useState(readLastQuery);
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [items, setItems] = useState<Artwork[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [restored, setRestored] = useState(initialQuery !== "");
  // the query whose results are on the screen now
  const [activeQuery, setActiveQuery] = useState("");

  const controller = useRef<AbortController | null>(null);
  const lastRun = useRef(""); // stops the same search running twice
  const skipDebounce = useRef(false);

  async function run(text: string) {
    const q = text.trim();
    controller.current?.abort(); // cancel the old search (C8)
    if (q === "") {
      lastRun.current = "";
      setStatus("idle");
      setItems([]);
      setTotal(0);
      setError(null);
      setActiveQuery("");
      return;
    }
    const c = new AbortController();
    controller.current = c;
    lastRun.current = q;
    setStatus("loading");
    setError(null);
    setMoreError(null);
    setLoadingMore(false);
    try {
      const page = await searchArtworks(q, 0, PAGE_SIZE, c.signal);
      if (c.signal.aborted) return; // a newer search has started
      setItems(page.items);
      setTotal(page.total);
      setActiveQuery(q);
      setStatus(page.items.length === 0 ? "empty" : "success");
      try {
        setSetting("lastQuery", q); // E3: continue after a restart
      } catch {}
    } catch (e) {
      if (c.signal.aborted) return; // cancelled on purpose: not an error
      lastRun.current = ""; // allow Try again with the same words
      setError(errorMessage(e));
      setStatus("error");
    }
  }

  // Search after a pause in typing.
  useEffect(() => {
    if (skipDebounce.current) {
      skipDebounce.current = false;
      return;
    }
    if (query.trim() === lastRun.current) return;
    // Check again when the pause is over: the Search button may already
    // have run this search (break-it test: it ran twice).
    const timer = setTimeout(() => {
      if (query.trim() !== lastRun.current) run(query);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // E3: restore the last search when the app starts.
  useEffect(() => {
    if (initialQuery !== "") run(initialQuery);
    return () => controller.current?.abort();
  }, []);

  function changeQuery(text: string) {
    setRestored(false);
    setQuery(text);
  }

  // The Search button or the keyboard's search key: run now.
  function submit() {
    setRestored(false);
    if (query.trim() === lastRun.current && status !== "error") return;
    run(query);
  }

  function clear() {
    skipDebounce.current = true;
    setRestored(false);
    setQuery("");
    run("");
    try {
      setSetting("lastQuery", "");
    } catch {}
  }

  async function loadMore() {
    if (loadingMore || status !== "success" || items.length >= total) return;
    const c = controller.current;
    if (!c) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await searchArtworks(activeQuery, items.length, PAGE_SIZE, c.signal);
      if (c.signal.aborted) return;
      // The same work must not appear twice (it would break the list keys).
      setItems((old) => {
        const seen = new Set(old.map((a) => a.id));
        return [...old, ...page.items.filter((a) => !seen.has(a.id))];
      });
      setTotal(page.total);
    } catch (e) {
      if (c.signal.aborted) return;
      setMoreError(errorMessage(e));
    } finally {
      if (!c.signal.aborted) setLoadingMore(false);
    }
  }

  return {
    query,
    changeQuery,
    submit,
    clear,
    retry: () => run(query),
    status,
    items,
    total,
    activeQuery,
    error,
    loadMore,
    loadingMore,
    moreError,
    hasMore: status === "success" && items.length < total,
    restored,
  };
}
