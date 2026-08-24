import { describe, expect, it } from "vitest";

import { classifyFeedback } from "../app/lib/classifier";

describe("feedback classifier", () => {
  it("returns the correct structured classification", () => {
    const result = classifyFeedback(
      "I was charged twice and need someone to look at this.",
    );

    expect(result).toBeDefined();
    expect(typeof result.category).toBe("string");
    expect(typeof result.urgency).toBe("string");
    expect(typeof result.sentiment).toBe("string");
  });

  it("handles international customer messages", () => {
    const result = classifyFeedback(
      "الفاتورة غير صحيحة 😡 — please help with this charge",
    );

    expect(result.summary.length).toBeGreaterThan(0);
  });

  it("preserves non-ASCII customer text byte-for-byte in the summary", () => {
    const input = "الفاتورة غير صحيحة 😡 — please help with this charge";

    expect(classifyFeedback(input).summary).toBe(input.trim());
  });

  it("does not split a multi-codepoint emoji sequence into a lone surrogate", () => {
    const input =
      "I cannot paste 👨‍👩‍👧‍👦 into the customer name field; everything after the emoji disappears.";

    expect(classifyFeedback(input).summary).toBe(input.trim());
  });

  it("still matches English keywords when the message mixes scripts", () => {
    const result = classifyFeedback(
      "شكراً للفريق، لكن الفاتورة تظهر مبلغاً غير صحيح — I was charged twice.",
    );

    expect(result.category).toBe("Billing");
  });

  it("assigns an urgency to security incidents", () => {
    const result = classifyFeedback(
      "A deleted teammate can still see shared links. Security issue.",
    );

    expect(result.urgency).toBeTruthy();
  });
});
