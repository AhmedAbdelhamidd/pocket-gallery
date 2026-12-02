// db/client.ts – opens the database file and creates the tables.
// Same setup as in lesson 8 and the Notes app (lesson 9).
// On the phone the database opens at once. In the browser (only used for
// testing) SQLite runs in a web worker, which must finish loading first:
// initDatabase() waits for it once, before the app is drawn.
import { Platform } from "react-native";
import { openDatabaseAsync, openDatabaseSync, SQLiteDatabase } from "expo-sqlite";
import { drizzle, ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

const NAME = "pocket-gallery.db";
// enableChangeListener is needed for useLiveQuery (the Saved list follows by itself).
const OPTIONS = { enableChangeListener: true };

// This SQL must match db/schema.ts!
const CREATE_TABLES = `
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
`;

// db is what the rest of the app uses.
export let db: ExpoSQLiteDatabase;
let expoDb: SQLiteDatabase | null = null;

function open() {
  expoDb = openDatabaseSync(NAME, OPTIONS);
  expoDb.execSync(CREATE_TABLES); // create the tables the first time the app starts
  db = drizzle(expoDb);
}

// On the phone: open straight away, so the first screen can read settings.
if (Platform.OS !== "web") open();

export function isDatabaseReady() {
  return expoDb !== null;
}

export async function initDatabase() {
  if (expoDb) return;
  await openDatabaseAsync(NAME, OPTIONS); // browser only: wait for the worker
  open();
}
