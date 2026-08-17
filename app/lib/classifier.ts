import type { Classification } from "@/app/lib/types";

const categoryRules = [
  {
    category: "Security",
    patterns: [
      /\bsecurity(?: issue| incident| concern)?\b/iu,
      /\bunauthori[sz]ed (?:access|user|login)\b/iu,
      /\bdata (?:breach|leak|exposure)\b/iu,
      /\bshared links?\b/iu,
      /\bdeleted (?:user|teammate|member)\b/iu,
      /\baccount takeover\b/iu,
      /\bexposed (?:data|records|credentials|secrets)\b/iu,
      /\bpermission(?:s)? (?:leak|issue|problem|bypass)\b/iu,
      /\banother compan(?:y|y's) (?:data|project|account)\b/iu,
      /\bsuspicious (?:activity|login|access)\b/iu,
    ],
  },
  {
    category: "Billing",
    patterns: [
      /\binvoices?\b/iu,
      /\bcharg(?:e|ed|es|ing)\b/iu,
      /\brefund(?:ed|s|ing)?\b/iu,
      /\bpayments?\b/iu,
      /\bbill(?:ed|ing|s)?\b/iu,
      /\bovercharg(?:e|ed|es|ing)\b/iu,
      /\bduplicate (?:charge|payment|transaction)\b/iu,
      /\b(?:credit|debit) cards?\b/iu,
      /\breceipts?\b/iu,
      /الفاتورة|غير صحيحة?/u,
    ],
  },
  {
    category: "Account",
    patterns: [
      /\b(?:log ?in|login)\b/iu,
      /\bpassword(?:less|s)?\b/iu,
      /\blocked out\b/iu,
      /\breset emails?\b/iu,
      /\bsign[ -]?in\b/iu,
      /\bauthenticat(?:e|ed|ion|ing)\b/iu,
      /\bverification codes?\b/iu,
      /\binvites?\b/iu,
      /\baccount access\b/iu,
      /\bworkspace access\b/iu,
    ],
  },
  {
    category: "Performance",
    patterns: [
      /\bslow(?:er|ly|ness)?\b/iu,
      /\b(?:freez(?:e|es|ing)|frozen)\b/iu,
      /\b(?:time(?:d)? out|timeouts?)\b/iu,
      /\blatenc(?:y|ies)\b/iu,
      /\blag(?:s|ged|ging)?\b/iu,
      /\bunresponsive\b/iu,
      /\bload(?:s|ed|ing)? forever\b/iu,
      /\btakes? (?:several |\d+ )?minutes?\b/iu,
      /\bperformance (?:issue|problem|regression)\b/iu,
      /\b(?:memory|cpu) (?:spike|usage|leak)\b/iu,
    ],
  },
  {
    category: "Integration",
    patterns: [
      /\bapi\b/iu,
      /\bwebhooks?\b/iu,
      /\bintegrations?\b/iu,
      /\bendpoints?\b/iu,
      /\boauth\b/iu,
      /\bsdks?\b/iu,
      /\bconnectors?\b/iu,
      /\bcallbacks?\b/iu,
      /\bpayloads?\b/iu,
      /\bsync (?:failure|error|issue|problem)\b/iu,
    ],
  },
  {
    category: "Feature request",
    patterns: [
      /\bcould you add\b/iu,
      /\bneed a way to\b/iu,
      /\bfeature requests?\b/iu,
      /\bsaml\b/iu,
      /\bwould like (?:a|an|the|to)\b/iu,
      /\bplease add\b/iu,
      /\bsupport for\b/iu,
      /\bability to\b/iu,
      /\bbulk (?:archive|edit|delete|update|export)\b/iu,
      /\benhancements?\b/iu,
    ],
  },
  {
    category: "Accessibility",
    patterns: [
      /\baccessibility\b/iu,
      /\bscreen readers?\b/iu,
      /\bleft[ -]to[ -]right\b/iu,
      /משמאל לימין/u,
      /\bkeyboard navigation\b/iu,
      /\baria(?: label| role| attribute)?\b/iu,
      /\bcolor contrast\b/iu,
      /\bfocus (?:indicator|order|state)\b/iu,
      /\balt(?:ernative)? text\b/iu,
      /\b(?:captions|subtitles)\b/iu,
    ],
  },
] as const;

function normalizeForRules(data: string) {
  return data.normalize("NFKC").toLowerCase();
}

function matchesAny(value: string, patterns: readonly RegExp[]) {
  return patterns.some((pattern) => pattern.test(value));
}

export function classifyFeedback(input: string): Classification {
  const normalizedInput = normalizeForRules(input);
  const category =
    categoryRules.find((rule) =>
      matchesAny(normalizedInput, rule.patterns),
    )?.category ?? "Product feedback";

  return {
    category,
    urgency: matchesAny(normalizedInput, [
      /\bsecurity\b/iu,
      /\blocked out\b/iu,
    ])
      ? "high"
      : "medium",
    sentiment: matchesAny(normalizedInput, [
      /\blov(?:e|ed|ing)\b/iu,
      /\bexcellent\b/iu,
      /🎉/u,
    ])
      ? "positive"
      : matchesAny(normalizedInput, [
          /\bcannot\b/iu,
          /\bnever\b/iu,
          /\bwrong\b/iu,
          /\bincorrect\b/iu,
          /😡/u,
          /غير صحيحة?/u,
        ])
        ? "negative"
        : "neutral",
    summary: input.slice(0, 118),
    provider: "rules",
  };
}
