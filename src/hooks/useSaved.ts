// hooks/useSaved.ts – saving and removing artworks (D6, D12).
// The list comes from the database with useLiveQuery: when a row is
// added or removed, every screen that shows saved works updates by itself.
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { ArtworkDetail } from "../api/museum";
import {
  deleteSaved,
  getSaved,
  insertSaved,
  savedListQuery,
  savedOneQuery,
  setLocalImage,
} from "../db/saved";
import { SavedArtwork } from "../db/schema";
import { deletePicture, downloadPicture } from "../utils/imageStore";

// How long the Undo bar stays (D6). Longer than the usual 4-5 s,
// because Raili reads slowly and the screen reader needs time.
export const UNDO_MS = 8000;

export function useSavedList() {
  const { data } = useLiveQuery(savedListQuery());
  return data ?? [];
}

export function useIsSaved(id: number) {
  const { data } = useLiveQuery(savedOneQuery(id), [id]);
  return (data ?? []).length > 0;
}

export function toSavedRow(a: ArtworkDetail): SavedArtwork {
  return {
    id: a.id,
    title: a.title,
    creator: a.creator,
    date: a.date,
    imageUrl: a.imageUrl,
    localImage: null,
    aspectRatio: a.aspectRatio,
    type: a.type,
    technique: a.technique,
    measurements: a.measurements,
    department: a.department,
    location: a.location,
    description: a.description,
    didYouKnow: a.didYouKnow,
    museumUrl: a.museumUrl,
    savedAt: Date.now(),
  };
}

export function useSaveActions() {
  const [removed, setRemoved] = useState<SavedArtwork | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // When the undo time is over, the local picture is deleted for real.
  function finishRemove(row: SavedArtwork | null) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (row && !getSaved(row.id)) deletePicture(row.localImage);
    setRemoved(null);
  }

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function save(a: ArtworkDetail) {
    setSaveError(null);
    try {
      insertSaved(toSavedRow(a));
      AccessibilityInfo.announceForAccessibility("Saved: " + a.title);
    } catch {
      setSaveError("The work could not be saved. There may be no free space on the phone.");
      return;
    }
    // Keep a copy of the picture for offline use. Saving does not wait for it.
    if (a.imageUrl) {
      const uri = await downloadPicture(a.id, a.imageUrl);
      if (uri) setLocalImage(a.id, uri);
    }
  }

  function remove(row: SavedArtwork) {
    if (removed) finishRemove(removed); // only one undo at a time
    deleteSaved(row.id);
    setRemoved(row);
    AccessibilityInfo.announceForAccessibility("Removed: " + row.title + ". Undo is available.");
    timer.current = setTimeout(() => finishRemove(row), UNDO_MS);
  }

  function undo() {
    if (!removed) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    insertSaved(removed); // same row back, also the same saved time and picture
    AccessibilityInfo.announceForAccessibility("Restored: " + removed.title);
    setRemoved(null);
  }

  return { save, remove, undo, removed, saveError, dismissUndo: () => finishRemove(removed) };
}
