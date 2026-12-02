// hooks/useDatabaseReady.ts – tells the root layout when the database can be used.
// On a phone it is ready at once; in the browser it takes a moment.
import { useEffect, useState } from "react";
import { initDatabase, isDatabaseReady } from "../db/client";

export function useDatabaseReady() {
  const [ready, setReady] = useState(isDatabaseReady);
  const [failed, setFailed] = useState(false);

  async function start() {
    setFailed(false);
    try {
      await initDatabase();
      setReady(true);
    } catch (e) {
      console.warn("Database did not open", e);
      setFailed(true);
    }
  }

  useEffect(() => {
    if (!ready) start();
  }, []);

  return { ready, failed, retry: start };
}
