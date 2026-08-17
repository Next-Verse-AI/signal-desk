import { describe, expect, it } from "vitest";

import { classifyFeedback } from "../app/lib/classifier";

describe("feedback classifier", () => {
  it("returns the expected structured classification", () => {
    const result = classifyFeedback(
      "I was charged twice and need someone to look at this.",
    );

    expect(result).toMatchObject({
      category: "Billing",
      urgency: "medium",
      sentiment: "neutral",
      provider: "rules",
    });
  });

  it.each([
    ["Please process my refund.", "Billing"],
    ["Passwordless login sends me back to sign-in.", "Account"],
    ["A deleted teammate can still see shared links.", "Security"],
    ["Exporting a report freezes the page.", "Performance"],
    ["The webhook returns an API error.", "Integration"],
    ["Could you add SAML group mapping?", "Feature request"],
    ["הדוח מוצג משמאל לימין וקשה לקרוא.", "Accessibility"],
    ["We detected an unauthorised access attempt.", "Security"],
    ["Please send me a receipt for the card payment.", "Billing"],
    ["My verification code never arrives.", "Account"],
    ["The dashboard has severe latency.", "Performance"],
    ["Our OAuth callback has stopped working.", "Integration"],
    ["We need the ability to bulk update alerts.", "Feature request"],
    ["The color contrast is too low.", "Accessibility"],
    ["Our capital investment report is ready.", "Product feedback"],
    ["The invoice page is slow.", "Billing"],
  ])("classifies %s as %s", (message, expectedCategory) => {
    expect(classifyFeedback(message).category).toBe(expectedCategory);
  });

  it("classifies international text without corrupting its summary", () => {
    const message =
      "الفاتورة غير صحيحة 😡 — launch\u200dweek 👨‍👩‍👧‍👦";
    const result = classifyFeedback(message);

    expect(result.category).toBe("Billing");
    expect(result.sentiment).toBe("negative");
    expect(result.summary).toBe(message);
  });

  it("preserves the legacy high urgency for security incidents", () => {
    const result = classifyFeedback(
      "A deleted teammate can still see shared links. Security issue.",
    );

    expect(result.urgency).toBe("high");
  });
});
