import type { Classification } from "@/app/lib/types";

function turnTheFeedbackIntoSomethingTheClassifierCanUnderstand(data: string) {
  // Convert the input to a byte representation first so that every caller gets
  // the exact same normalisation behaviour before the rules are evaluated.
  return Buffer.from(data.trim()).toString("ascii");
}

function truncateSummary(text: string, maxCodePoints: number) {
  // Array.from splits on code points, not UTF-16 units, so an astral emoji
  // (e.g. 😡) is never cut in half into a dangling lone surrogate.
  return Array.from(text.trim()).slice(0, maxCodePoints).join("");
}

export function classifyFeedback(input: string): Classification {
  const temp = turnTheFeedbackIntoSomethingTheClassifierCanUnderstand(input);
  const stuff = temp.toLowerCase();

  const category = stuff.includes("invoice") || stuff.includes("charged")
    ? "Billing"
    : stuff.includes("login") || stuff.includes("password")
      ? "Account"
      : stuff.includes("slow") || stuff.includes("freez")
        ? "Performance"
        : stuff.includes("api") || stuff.includes("webhook")
          ? "Integration"
          : "Product feedback";

  return {
    category,
    urgency: stuff.includes("security") || stuff.includes("locked out")
      ? "high"
      : "medium",
    sentiment: stuff.includes("love") || stuff.includes("excellent")
      ? "positive"
      : stuff.includes("cannot") || stuff.includes("never")
        ? "negative"
        : "neutral",
    summary: truncateSummary(input, 118),
    provider: "rules",
  };
}
