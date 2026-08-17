import { describe, expect, it } from "vitest";

import { classifyFeedback } from "../app/lib/classifier";

describe("feedback classifier", () => {
  describe("category", () => {
    it("routes billing keywords to Billing", () => {
      expect(
        classifyFeedback("I was charged twice and need a refund").category,
      ).toBe("Billing");
      expect(
        classifyFeedback("The invoice shows the wrong amount.").category,
      ).toBe("Billing");
    });

    it("routes login/auth keywords to Account", () => {
      expect(classifyFeedback("Cannot log in with SSO").category).toBe(
        "Account",
      );
      expect(
        classifyFeedback("Passwordless login sends me back to sign-in.")
          .category,
      ).toBe("Account");
    });

    it("routes API/webhook keywords to Integration", () => {
      expect(classifyFeedback("Webhook is delivering 429s.").category).toBe(
        "Integration",
      );
    });

    it("routes outage/down keywords to Reliability", () => {
      expect(
        classifyFeedback("The API returned 500s during a production outage")
          .category,
      ).toBe("Reliability");
    });

    it("falls back to Product feedback for unrelated praise", () => {
      expect(
        classifyFeedback("The onboarding checklist was clear.").category,
      ).toBe("Product feedback");
    });
  });

  describe("urgency", () => {
    it("flags security incidents as high", () => {
      expect(
        classifyFeedback(
          "A deleted teammate can still see shared links. Security issue.",
        ).urgency,
      ).toBe("high");
    });

    it("flags outages, SLAs, and urgent language as high", () => {
      expect(classifyFeedback("This is urgent, our prod is down").urgency).toBe(
        "high",
      );
      expect(
        classifyFeedback("Sev-1 incident — customers are impacted").urgency,
      ).toBe("high");
      expect(
        classifyFeedback("Duplicate charge, needs refund before COB").urgency,
      ).toBe("high");
    });

    it("defaults to medium for routine feedback", () => {
      expect(
        classifyFeedback("Could you add SAML group mapping?").urgency,
      ).toBe("medium");
    });
  });

  describe("sentiment", () => {
    it("detects positive language", () => {
      expect(
        classifyFeedback("Love the new activity timeline 🎉").sentiment,
      ).toBe("positive");
      expect(
        classifyFeedback("Search is much faster now, nicely done.").sentiment,
      ).toBe("positive");
    });

    it("detects negative language beyond just 'cannot'/'never'", () => {
      expect(
        classifyFeedback("The mobile app is broken and frustrating.")
          .sentiment,
      ).toBe("negative");
      expect(
        classifyFeedback("The export failed with an error.").sentiment,
      ).toBe("negative");
    });
  });

  describe("summary preservation", () => {
    it("preserves non-ASCII text byte-for-byte (Arabic)", () => {
      const message = "شكراً للفريق، لكن الفاتورة تظهر مبلغاً غير صحيح";
      const result = classifyFeedback(message);
      expect(result.summary).toBe(message);
    });

    it("preserves emoji including ZWJ sequences", () => {
      const message = "I cannot paste 👨‍👩‍👧‍👦 into the customer name field";
      const result = classifyFeedback(message);
      expect(result.summary).toContain("👨‍👩‍👧‍👦");
    });

    it("preserves Hebrew (RTL) text", () => {
      const message = "הדוח השבועי מוצג משמאל לימין";
      const result = classifyFeedback(message);
      expect(result.summary).toBe(message);
    });

    it("collapses whitespace but keeps content", () => {
      const result = classifyFeedback("  hello    world  \n\n  again  ");
      expect(result.summary).toBe("hello world again");
    });

    it("truncates on a codepoint boundary rather than mid-emoji", () => {
      const long = "a".repeat(200) + "🎉";
      const result = classifyFeedback(long);
      expect(result.summary.length).toBeLessThanOrEqual(140);
      expect(result.summary.endsWith("…")).toBe(true);
    });
  });

  it("classifies international billing complaints via the Latin fragment", () => {
    // The Arabic portion says the invoice is wrong; the Latin tail
    // ("charge") should still route this to Billing.
    const result = classifyFeedback(
      "الفاتورة غير صحيحة 😡 — please help with this charge",
    );
    expect(result.category).toBe("Billing");
    expect(result.summary).toContain("😡");
  });
});
