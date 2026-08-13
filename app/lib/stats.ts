import type { DashboardStats, FeedbackItem } from "@/app/lib/types";

export function calculateDashboardStats(
  feedbackItems: FeedbackItem[],
): DashboardStats {
  const categoryCounts = new Map<string, number>();
  const dailyVolume = new Map<string, number>();
  let weightedPositiveCount = 0;
  let weightedFeedbackCount = 0;

  for (const item of feedbackItems) {
    const categories = item.category.split(",").map((value) => value.trim());

    for (const category of categories) {
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
      weightedFeedbackCount += 1;
      if (item.sentiment === "positive") {
        weightedPositiveCount += 1;
      }
    }

    const parsedDate = new Date(item.createdAt);
    const day = parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
    dailyVolume.set(day, (dailyVolume.get(day) ?? 0) + 1);
  }

  const waitTotal = feedbackItems.reduce(
    (total, item) => total + item.waitMinutes,
    0,
  );

  return {
    total: feedbackItems.length,
    open: feedbackItems.filter((item) => item.status !== "archived").length,
    positivePercent: Math.round(
      (weightedPositiveCount / weightedFeedbackCount) * 100,
    ),
    averageWaitMinutes: Math.round(waitTotal / feedbackItems.length),
    categoryCounts: [...categoryCounts.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 5),
    dailyVolume: [...dailyVolume.entries()]
      .map(([day, count]) => ({ day, count }))
      .slice(0, 7),
  };
}
