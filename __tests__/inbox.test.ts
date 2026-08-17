import { describe, expect, it } from "vitest";

import {
  categoryForDisplay,
  categoryTone,
  collectSettledValues,
  filterAndSortFeedback,
} from "../app/lib/inbox";
import type { FeedbackItem } from "../app/lib/types";

const unicodeFeedback =
  "הדוח השבועי 👨‍👩‍👧‍👦 launch\u200dweek — الفاتورة";

const items: FeedbackItem[] = [
  makeFeedback({
    id: "low",
    feedback: unicodeFeedback,
    category: "Payment issue",
    urgency: "low",
    status: "reviewed",
    createdAt: "2026-08-16 09:00:00",
    waitMinutes: 30,
  }),
  makeFeedback({
    id: "critical",
    category: "Security, Account",
    urgency: "critical",
    status: "new",
    createdAt: "2026-08-16 11:00:00",
    waitMinutes: 120,
  }),
  makeFeedback({
    id: "high",
    category: "Feature Request",
    urgency: "high",
    status: "new",
    createdAt: "2026-08-16 10:00:00",
    waitMinutes: 240,
  }),
];

describe("inbox view helpers", () => {
  it("filters status and urgency before sorting", () => {
    const result = filterAndSortFeedback(items, {
      query: "",
      status: "new",
      urgency: "high",
      sort: "newest",
    });

    expect(result.map((item) => item.id)).toEqual(["high"]);
  });

  it("sorts by operational urgency and wait time", () => {
    const result = filterAndSortFeedback(items, {
      query: "",
      status: "all",
      urgency: "all",
      sort: "urgency",
    });

    expect(result.map((item) => item.id)).toEqual([
      "critical",
      "high",
      "low",
    ]);
  });

  it("searches Unicode without altering customer text", () => {
    const result = filterAndSortFeedback(items, {
      query: "الفاتورة",
      status: "all",
      urgency: "all",
      sort: "newest",
    });

    expect(result).toHaveLength(1);
    expect(result[0].feedback).toBe(unicodeFeedback);
  });

  it("normalizes legacy category labels for display and colour", () => {
    expect(categoryForDisplay("Payment issue")).toBe("Billing");
    expect(categoryForDisplay("Login issue")).toBe("Account");
    expect(categoryTone("Security, Account")).toBe("account");
    expect(categoryTone("Feature Request")).toBe("feature");
  });

  it("keeps successful values when some concurrent requests fail", () => {
    const result = collectSettledValues([
      { status: "fulfilled", value: items[0] },
      { status: "rejected", reason: new Error("Request failed") },
      { status: "fulfilled", value: items[2] },
    ]);

    expect(result.values.map((item) => item.id)).toEqual(["low", "high"]);
    expect(result.rejectedCount).toBe(1);
  });
});

function makeFeedback(
  overrides: Partial<FeedbackItem> & Pick<FeedbackItem, "id">,
): FeedbackItem {
  return {
    customer: "Maya Chen",
    company: "Northstar Labs",
    email: "maya@northstar.example",
    feedback: "Please help with this issue.",
    category: "Product",
    urgency: "medium",
    sentiment: "neutral",
    sentimentScore: 0.08,
    status: "new",
    createdAt: "2026-08-16 08:00:00",
    source: "email",
    waitMinutes: 60,
    slaHours: 4,
    tags: [],
    ...overrides,
  };
}
