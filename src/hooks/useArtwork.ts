// hooks/useArtwork.ts – the state of the detail screen.
// A saved work is read from the database: it opens without a network (C3).
// Other works are fetched from the museum, with loading and error states.
import { useEffect, useRef, useState } from "react";
import { ArtworkDetail, getArtwork } from "../api/museum";
import { getSaved } from "../db/saved";
import { SavedArtwork } from "../db/schema";
import { errorMessage } from "../utils/messages";

export type DetailStatus = "loading" | "success" | "error";

function fromSaved(row: SavedArtwork): ArtworkDetail {
  return {
    id: row.id,
    title: row.title,
    creator: row.creator,
    date: row.date,
    // the local copy of the picture if we have one
    imageUrl: row.localImage ?? row.imageUrl,
    aspectRatio: row.aspectRatio,
    type: row.type,
    technique: row.technique,
    measurements: row.measurements,
    department: row.department,
    location: row.location,
    description: row.description,
    didYouKnow: row.didYouKnow,
    museumUrl: row.museumUrl,
  };
}

export function useArtwork(id: number) {
  const [status, setStatus] = useState<DetailStatus>("loading");
  const [artwork, setArtwork] = useState<ArtworkDetail | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  async function load() {
    controller.current?.abort();
    setError(null);
    let saved: SavedArtwork | undefined;
    try {
      saved = getSaved(id);
    } catch {}
    if (saved) {
      setArtwork(fromSaved(saved));
      setSavedAt(saved.savedAt);
      setStatus("success");
      return;
    }
    if (!Number.isFinite(id)) {
      setError("This artwork could not be found.");
      setStatus("error");
      return;
    }
    const c = new AbortController();
    controller.current = c;
    setStatus("loading");
    try {
      const a = await getArtwork(id, c.signal);
      if (c.signal.aborted) return;
      setArtwork(a);
      setSavedAt(null);
      setStatus("success");
    } catch (e) {
      if (c.signal.aborted) return;
      setError(errorMessage(e));
      setStatus("error");
    }
  }

  useEffect(() => {
    load();
    return () => controller.current?.abort();
  }, [id]);

  return { status, artwork, savedAt, error, retry: load };
}
