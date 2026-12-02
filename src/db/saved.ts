// db/saved.ts – the data functions for saved artworks.
// Screens never call these directly; they go through hooks/useSaved.ts.
import { desc, eq } from "drizzle-orm";
import { db } from "./client";
import { savedArtworks, SavedArtwork } from "./schema";

export function savedListQuery() {
  // newest first
  return db.select().from(savedArtworks).orderBy(desc(savedArtworks.savedAt));
}

export function savedOneQuery(id: number) {
  return db.select().from(savedArtworks).where(eq(savedArtworks.id, id));
}

export function getSaved(id: number): SavedArtwork | undefined {
  return db.select().from(savedArtworks).where(eq(savedArtworks.id, id)).get();
}

export function insertSaved(row: SavedArtwork) {
  db.insert(savedArtworks).values(row).onConflictDoNothing().run();
}

export function setLocalImage(id: number, uri: string | null) {
  db.update(savedArtworks).set({ localImage: uri }).where(eq(savedArtworks.id, id)).run();
}

export function deleteSaved(id: number) {
  db.delete(savedArtworks).where(eq(savedArtworks.id, id)).run();
}
