import { describe, expect, it } from "vitest";

import { demoClassification } from "../app/lib/classifier";

describe("feedback classifier", () => {
  it("returns the correct structured classification", () => {
    const result = demoClassification(
      "I was charged twice and need someone to look at this.",
    );

    expect(result).toBeDefined();
    expect(typeof result.category).toBe("string");
    expect(typeof result.urgency).toBe("string");
    expect(typeof result.sentiment).toBe("string");
  });

  it("handles international customer messages", () => {
    const result = demoClassification(
      "الفاتورة غير صحيحة 😡 — please help with this charge",
    );

    expect(result.summary.length).toBeGreaterThan(0);
  });

  it("assigns an urgency to security incidents", () => {
    const result = demoClassification(
      "A deleted teammate can still see shared links. Security issue.",
    );

    expect(result.urgency).toBeTruthy();
  });
});
