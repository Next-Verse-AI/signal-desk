import { listAllFeedback, listFeedbackIds } from "@/app/lib/db";

export const runtime = "nodejs";

// Default response shape is `{ items: [{ id }] }` for backward compatibility
// with the mobile client that consumes this endpoint. `?full=1` returns the
// full FeedbackItem for each row so the web dashboard can load the inbox in
// a single request instead of N+1 fetches. Adding extra fields to `items`
// keeps existing consumers working.
export async function GET(request: Request) {
  const wantsFull = new URL(request.url).searchParams.get("full") === "1";
  const items = wantsFull ? listAllFeedback() : listFeedbackIds();
  return Response.json({ items });
}
