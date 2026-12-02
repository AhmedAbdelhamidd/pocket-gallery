// db/client.ts – opens the database file and creates the tables.
// Same setup as in lesson 8 and the Notes app (lesson 9).
import { openDatabaseSync } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

// enableChangeListener is needed for useLiveQuery (the Saved list follows by itself).
const expoDb = openDatabaseSync("pocket-gallery.db", { enableChangeListener: true });

// Create the tables the first time the app starts.
// This SQL must match db/schema.ts!
expoDb.execSync(`
  CREATE TABLE IF NOT EXISTS saved_artworks (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    creator TEXT,
    date TEXT,
    image_url TEXT,
    local_image TEXT,
    aspect_ratio REAL,
    type TEXT,
    technique TEXT,
    measurements TEXT,
    department TEXT,
    location TEXT,
    description TEXT,
    did_you_know TEXT,
    museum_url TEXT,
    saved_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export const db = drizzle(expoDb);
