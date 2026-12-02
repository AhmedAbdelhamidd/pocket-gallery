// db/schema.ts – the tables, described for Drizzle.
// The same tables are created with SQL in db/client.ts. The two must match.
import { sqliteTable, integer, real, text } from "drizzle-orm/sqlite-core";

// A saved artwork. We keep a full copy of the facts, so the detail
// screen can open without a network (Mikko on the bus).
export const savedArtworks = sqliteTable("saved_artworks", {
  id: integer("id").primaryKey(), // the museum's own artwork id
  title: text("title").notNull(),
  creator: text("creator"),
  date: text("date"),
  imageUrl: text("image_url"), // address on the museum's server
  localImage: text("local_image"), // copy of the picture on the phone
  aspectRatio: real("aspect_ratio"),
  type: text("type"),
  technique: text("technique"),
  measurements: text("measurements"),
  department: text("department"),
  location: text("location"),
  description: text("description"),
  didYouKnow: text("did_you_know"),
  museumUrl: text("museum_url"),
  savedAt: integer("saved_at").notNull(), // time in ms, for "saved on" and sorting
});

// Settings and small app state as key-value rows,
// e.g. highContrast = "1", lastQuery = "cat".
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type SavedArtwork = typeof savedArtworks.$inferSelect;
