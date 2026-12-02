// api/museum.ts
// The only file that talks to the Cleveland Museum of Art Open Access API.
// Screens never call this directly: they use the hooks in src/hooks.
// Base code from the assignment's example (slides 13-14), extended with
// cancelling, a time limit, error types and the detail fields we show.

const BASE = "https://openaccess-api.clevelandart.org/api/artworks/";

// How long we wait before we give up on a request (Mikko's bus).
const TIMEOUT_MS = 15000;

// ---- Raw shapes from the API (only the fields we read) ----

type ApiImage = { url: string; width: string; height: string };

type ApiArtwork = {
  id: number;
  title: string | null;
  creation_date: string | null;
  culture: string[] | null;
  creators: { description: string | null }[] | null;
  images: { web?: ApiImage } | null;
};

type ApiDetail = ApiArtwork & {
  type: string | null;
  technique: string | null;
  measurements: string | null;
  department: string | null;
  current_location: string | null;
  description: string | null;
  did_you_know: string | null;
  tombstone: string | null;
  url: string | null;
};

// ---- The shapes the app uses. Screens never see the raw JSON. ----

export type Artwork = {
  id: number;
  title: string;
  creator: string | null;
  date: string | null;
  imageUrl: string | null;
  aspectRatio: number | null; // width / height of the picture
};

export type ArtworkDetail = Artwork & {
  type: string | null;
  technique: string | null;
  measurements: string | null;
  department: string | null;
  location: string | null;
  description: string | null;
  didYouKnow: string | null;
  museumUrl: string | null;
};

export type SearchPage = { total: number; items: Artwork[] };

// What went wrong, in a form the hooks can turn into plain language.
export type ApiErrorKind = "network" | "timeout" | "server" | "notFound";

export class ApiError extends Error {
  kind: ApiErrorKind;
  constructor(kind: ApiErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

// ---- Small helpers ----

// Empty strings, "None" and whitespace count as missing data.
function clean(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (text === "" || text === "None") return null;
  return text;
}

// Some texts (description) contain HTML tags. We show plain text.
function stripHtml(value: string | null | undefined): string | null {
  const text = clean(value);
  if (!text) return null;
  return clean(
    text
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
  );
}

function toRatio(img: ApiImage | undefined): number | null {
  if (!img) return null;
  const w = Number(img.width); // the API gives sizes as text
  const h = Number(img.height);
  if (!w || !h) return null;
  return w / h;
}

function toArtwork(a: ApiArtwork): Artwork {
  const web = a.images?.web;
  return {
    id: a.id,
    title: clean(a.title) ?? "Untitled",
    // creators is often empty: then we fall back to the culture
    creator: clean(a.creators?.[0]?.description) ?? clean(a.culture?.[0]),
    date: clean(a.creation_date),
    imageUrl: clean(web?.url),
    aspectRatio: toRatio(web),
  };
}

// fetch with a cancel signal from the caller and our own time limit.
async function getJson(url: string, signal?: AbortSignal): Promise<any> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  // If the caller cancels (a newer search started), we cancel too.
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (response.status === 404) throw new ApiError("notFound", "Not found");
    if (!response.ok) throw new ApiError("server", "Server answered " + response.status);
    return await response.json();
  } catch (e: any) {
    if (e instanceof ApiError) throw e;
    if (signal?.aborted) throw e; // cancelled on purpose: the hook ignores it
    if (timedOut) throw new ApiError("timeout", "The museum did not answer in time");
    throw new ApiError("network", "No connection");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

// ---- Public functions ----

// Search: only works with a picture and a free licence (CC0).
// limit is always sent, otherwise the API can return 1000 records.
export async function searchArtworks(
  query: string,
  skip: number,
  limit: number,
  signal?: AbortSignal
): Promise<SearchPage> {
  const url =
    BASE +
    "?q=" + encodeURIComponent(query) +
    "&has_image=1&cc0=1" +
    "&skip=" + skip +
    "&limit=" + limit +
    "&fields=id,title,creators,culture,creation_date,images";
  const json = await getJson(url, signal);
  return {
    total: json.info?.total ?? 0,
    items: (json.data ?? []).map(toArtwork),
  };
}

// One artwork with all the facts the detail screen can show.
export async function getArtwork(id: number, signal?: AbortSignal): Promise<ArtworkDetail> {
  const json = await getJson(BASE + id, signal);
  const a: ApiDetail = json.data;
  return {
    ...toArtwork(a),
    type: clean(a.type),
    technique: clean(a.technique),
    measurements: clean(a.measurements),
    department: clean(a.department),
    location: clean(a.current_location),
    description: stripHtml(a.description),
    didYouKnow: stripHtml(a.did_you_know),
    museumUrl: clean(a.url),
  };
}

// Shown in the app so the user knows where the data comes from (C8).
export const DATA_SOURCE =
  "Artworks and pictures: Cleveland Museum of Art Open Access (CC0)";
