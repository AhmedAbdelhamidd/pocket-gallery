// components/SourceNote.tsx – where the data comes from (C8).
import { DATA_SOURCE } from "../api/museum";
import { AppText } from "./AppText";

export function SourceNote() {
  return <AppText variant="small" style={{ marginVertical: 8 }}>{DATA_SOURCE}</AppText>;
}
