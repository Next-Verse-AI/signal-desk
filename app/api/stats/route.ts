import { listAllFeedback } from "@/app/lib/db";
import { calculateDashboardStats } from "@/app/lib/stats";

export const runtime = "nodejs";

export async function GET() {
  return Response.json({ stats: calculateDashboardStats(listAllFeedback()) });
}
