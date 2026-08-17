import type { Classification } from "@/app/lib/types";

// Normalise while preserving customer text byte-for-byte. The previous
// implementation ran the input through Buffer.from(...).toString("ascii"),
// which corrupted every non-ASCII character (Arabic, Hebrew, accented Latin,
// emoji) into unreadable bytes before matching. That destroyed both the
// summary shown to agents and any chance of matching keywords in translated
// or copy-pasted content.
function normaliseForMatching(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’“”]/g, "'"); // curly quotes → straight
}

interface Rule {
  category: string;
  patterns: RegExp[];
}

// Rules are evaluated in order; the first match wins. Patterns use word
// boundaries where possible so "loginhandler" doesn't get classified as
// Account. Multiple synonyms per category keep things forgiving to how
// customers actually phrase things.
const categoryRules: Rule[] = [
  {
    category: "Billing",
    patterns: [
      /\b(invoice|charged?|charge|billing|refund|payment|receipt|subscription|price|pricing|plan)\b/,
      /\b(overcharg\w*|double[- ]charged?|duplicate charge)\b/,
    ],
  },
  {
    category: "Account",
    patterns: [
      /\b(login|log ?in|sign ?in|password|sso|saml|mfa|2fa|otp|passwordless)\b/,
      /\b(locked out|can'?t (log ?in|sign ?in|access)|reset (email|link|password))\b/,
      /\b(authentication|authenticate|invite|access)\b/,
    ],
  },
  {
    category: "Performance",
    patterns: [
      /\b(slow|slug{2,}ish|lag{1,}y?|freez\w*|hang\w*|timeout|timed? out)\b/,
      /\b(unresponsive|takes? (ages|forever|too long))\b/,
    ],
  },
  {
    // Reliability comes before Integration so "production outage" beats
    // the plain "api" match in messages that mention both.
    category: "Reliability",
    patterns: [
      /\b(outage|downtime|status page|incident|crashed?|crashing)\b/,
      /\b(is down|went down|going down|down (again|now|for))\b/,
      /\b(500|502|503|504|internal server error)\b/,
    ],
  },
  {
    category: "Integration",
    patterns: [
      /\b(api|apis|webhook|webhooks|integration|integrations|endpoint|rate ?limit)\b/,
      /\b(429|4\d\d)\b/,
    ],
  },
  {
    category: "Feature request",
    patterns: [
      /\b(feature request|please add|could you add|would love|it would be (nice|great)|wish list)\b/,
      /\b(add support for|missing feature)\b/,
    ],
  },
  {
    category: "Documentation",
    patterns: [
      /\b(docs?|documentation|readme|guide|tutorial|example|changelog)\b/,
    ],
  },
  {
    category: "Mobile",
    patterns: [/\b(mobile( app)?|ios|android|iphone|ipad)\b/],
  },
  {
    category: "Notifications",
    patterns: [/\b(notification|notifications|email alert|push notification)\b/],
  },
];

const highUrgencyPatterns: RegExp[] = [
  /\b(security|breach|leak|exposed|exposure|pii|gdpr)\b/,
  /\b(locked out|can'?t (log ?in|sign ?in|access))\b/,
  /\b(urgent|urgently|asap|immediately|blocker|blocking|showstopper)\b/,
  /\b(outage|downtime|down|production|prod|customers? (are )?impacted|revenue)\b/,
  /\b(sla|sev[- ]?[012]|p[012]|critical)\b/,
  /\b(refund|charged? (twice|two times|duplicate)|duplicate (charge|payment))\b/,
  /\b(launch (is|today)|before close of business|cob)\b/,
];

const negativeSentimentPatterns: RegExp[] = [
  /\b(cannot|can'?t|couldn'?t|won'?t|doesn'?t work|not working|broken|broke)\b/,
  /\b(never|nothing|nobody|no one)\b/,
  /\b(bad|wrong|worse|worst|awful|terrible|horrible|useless|frustrat\w+|angry|upset|painful|annoying|hate)\b/,
  /\b(failed|failing|failure|error|errors|bug|issue|problem)\b/,
  /\b(missing|lost|corrupt\w*)\b/,
];

const positiveSentimentPatterns: RegExp[] = [
  /\b(love|loved|loves|excellent|amazing|awesome|fantastic|great|wonderful|nice|nicely done)\b/,
  /\b(thanks|thank you|thx|appreciate|appreciated)\b/,
  /\b(much (better|faster)|works? (great|well|perfectly))\b/,
];

function firstMatchingCategory(normalised: string): string {
  for (const rule of categoryRules) {
    if (rule.patterns.some((pattern) => pattern.test(normalised))) {
      return rule.category;
    }
  }
  return "Product feedback";
}

function anyMatch(normalised: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(normalised));
}

function buildSummary(input: string): string {
  // Preserve customer text (including emoji and RTL scripts). Trim only
  // leading/trailing whitespace, collapse internal newlines/runs of spaces
  // so the summary reads as one line, and truncate on a codepoint boundary.
  const collapsed = input.trim().replace(/\s+/gu, " ");
  const asArray = Array.from(collapsed); // codepoint-aware slice
  if (asArray.length <= 140) return collapsed;
  return asArray.slice(0, 137).join("").trimEnd() + "…";
}

export function classifyFeedback(input: string): Classification {
  const normalised = normaliseForMatching(input);

  const category = firstMatchingCategory(normalised);

  const urgency = anyMatch(normalised, highUrgencyPatterns) ? "high" : "medium";

  const sentiment = anyMatch(normalised, positiveSentimentPatterns)
    ? "positive"
    : anyMatch(normalised, negativeSentimentPatterns)
      ? "negative"
      : "neutral";

  return {
    category,
    urgency,
    sentiment,
    summary: buildSummary(input),
    provider: "rules",
  };
}
