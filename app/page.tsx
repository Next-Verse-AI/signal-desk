import { connection } from "next/server";

import { Dashboard } from "@/app/components/Dashboard";
import { listAllFeedback } from "@/app/lib/db";
import { calculateDashboardStats } from "@/app/lib/stats";

export default async function Home() {
  // better-sqlite3 queries are synchronous, so they would otherwise resolve
  // during prerendering and bake build-time rows into the static HTML.
  await connection();

  const feedback = listAllFeedback();

  return (
    <Dashboard feedback={feedback} stats={calculateDashboardStats(feedback)} />
  );
}
