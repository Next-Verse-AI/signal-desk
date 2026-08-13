import { listFeedbackIds } from "@/app/lib/db";

export const runtime = "nodejs";

export async function GET() {
  return Response.json({ items: listFeedbackIds() });
}
