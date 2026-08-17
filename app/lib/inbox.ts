import type { FeedbackItem, FeedbackStatus } from "@/app/lib/types";

export type InboxStatusFilter = "all" | FeedbackStatus;
export type InboxUrgencyFilter =
  | "all"
  | "critical"
  | "high"
  | "medium"
  | "low";
export type InboxSort = "newest" | "oldest" | "urgency" | "waiting";

interface InboxViewOptions {
  query: string;
  status: InboxStatusFilter;
  urgency: InboxUrgencyFilter;
  sort: InboxSort;
}

const urgencyRank: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function categoryForDisplay(category: string) {
  const value = category.toLowerCase();
  if (value.includes("billing") || value.includes("payment")) return "Billing";
  if (
    value.includes("account") ||
    value.includes("login") ||
    value.includes("authentication")
  ) {
    return "Account";
  }
  if (value.includes("feature")) return "Feature request";
  return category.split(",")[0];
}

export function categoryTone(category: string) {
  const value = categoryForDisplay(category).toLowerCase();
  if (value.includes("billing")) return "billing";
  if (value.includes("account")) return "account";
  if (value.includes("security")) return "security";
  if (value.includes("feature")) return "feature";
  if (value.includes("bug")) return "bug";
  if (value.includes("praise") || value.includes("product")) return "product";
  return "general";
}

export function collectSettledValues<T>(
  results: readonly PromiseSettledResult<T>[],
) {
  const values: T[] = [];
  let rejectedCount = 0;

  for (const result of results) {
    if (result.status === "fulfilled") {
      values.push(result.value);
    } else {
      rejectedCount += 1;
    }
  }

  return { values, rejectedCount };
}

export function filterAndSortFeedback(
  items: FeedbackItem[],
  options: InboxViewOptions,
) {
  const normalizedQuery = options.query.trim().toLocaleLowerCase();

  const filteredItems = items.filter((item) => {
    if (options.status !== "all" && item.status !== options.status) {
      return false;
    }
    if (
      options.urgency !== "all" &&
      item.urgency.toLowerCase() !== options.urgency
    ) {
      return false;
    }
    if (!normalizedQuery) return true;

    return [
      item.customer,
      item.company,
      item.feedback,
      item.category,
      item.source,
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(normalizedQuery);
  });

  return [...filteredItems].sort((first, second) => {
    if (options.sort === "oldest") {
      return (
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime()
      );
    }
    if (options.sort === "urgency") {
      return (
        (urgencyRank[first.urgency.toLowerCase()] ?? 99) -
          (urgencyRank[second.urgency.toLowerCase()] ?? 99) ||
        second.waitMinutes - first.waitMinutes
      );
    }
    if (options.sort === "waiting") {
      return second.waitMinutes - first.waitMinutes;
    }
    return (
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime()
    );
  });
}
