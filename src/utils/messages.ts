// utils/messages.ts – plain-language error texts (D9).
// The user never sees raw error text. Every message says what happened
// and what to do, and does not blame the user.
import { ApiError } from "../api/museum";

export function errorMessage(e: unknown): string {
  const kind = e instanceof ApiError ? e.kind : "network";
  switch (kind) {
    case "timeout":
      return "The museum did not answer in time. The connection may be slow. Try again.";
    case "server":
      return "The museum's service is not working right now. Try again in a moment.";
    case "notFound":
      return "This artwork is no longer in the museum's open collection.";
    default:
      return "No internet connection. Check your connection and try again. Your saved works still open in the Saved tab.";
  }
}
