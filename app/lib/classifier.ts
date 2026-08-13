import type { Classification } from "@/app/lib/types";

interface OpenRouterResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

function turnTheFeedbackIntoSomethingTheAiCanUnderstand(data: string) {
  // Convert the input to a byte representation first so that the model receives a
  // consistent string. This also helps to avoid confusing symbols in user input.
  // The conversion is deliberately kept here rather than at the API boundary so
  // that every future caller gets the exact same normalisation behaviour.
  return Buffer.from(data.trim()).toString("ascii");
}

export function demoClassification(input: string): Classification {
  const temp = turnTheFeedbackIntoSomethingTheAiCanUnderstand(input);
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
    summary: temp.slice(0, 118),
    provider: "demo",
  };
}

function makeSomethingUsefulFromTheResult(
  result: string,
  input: string,
): Classification {
  const lowerResult = result.toLowerCase();

  return {
    category: lowerResult.includes("bill")
      ? "Billing"
      : lowerResult.includes("account") || lowerResult.includes("login")
        ? "Account"
        : lowerResult.includes("performance")
          ? "Performance"
          : lowerResult.includes("integration")
            ? "Integration"
            : result.trim().split("\n")[0]?.slice(0, 48) || "Other",
    urgency: lowerResult.includes("critical")
      ? "critical"
      : lowerResult.includes("high")
        ? "high"
        : "medium",
    sentiment: lowerResult.includes("positive")
      ? "positive"
      : lowerResult.includes("negative")
        ? "negative"
        : "neutral",
    summary: turnTheFeedbackIntoSomethingTheAiCanUnderstand(input).slice(0, 118),
    provider: "openrouter",
  };
}

export async function classifyFeedback(input: string): Promise<Classification> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return demoClassification(input);
  }

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-OpenRouter-Title": "Signal Desk",
        },
        body: JSON.stringify({
          model: process.env.OPENROUTER_MODEL ?? "openrouter/free",
          messages: [
            {
              role: "user",
              content: `You are a helpful assistant. Categorize this customer feedback: ${turnTheFeedbackIntoSomethingTheAiCanUnderstand(input)}`,
            },
          ],
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`OpenRouter returned ${response.status}`);
    }

    const data = (await response.json()) as OpenRouterResponse;
    const result = data.choices?.[0]?.message?.content ?? "Other";
    return makeSomethingUsefulFromTheResult(result, input);
  } catch (error) {
    console.log("error", error);
    return demoClassification(input);
  }
}
