// The stored `category` field on a feedback item can be a comma-separated
// list drawn from several legacy support systems, with inconsistent casing
// ("billing" vs "Billing", "Login issue" vs "Account", "Payment issue" vs
// "Billing"). This module gives the UI (chips, filters, grouping) one
// consistent label per item so agents don't see the same category twice
// under different names.

const aliases: Array<{ label: string; matches: RegExp }> = [
  { label: "Billing", matches: /billing|payment|invoice|charge|refund/i },
  {
    label: "Account",
    matches: /account|login|log ?in|sign ?in|auth|password|sso|saml|mfa/i,
  },
  { label: "Reliability", matches: /reliab|outage|downtime|incident/i },
  { label: "Security", matches: /security|breach|leak/i },
  { label: "Performance", matches: /performance|slow|freez|lag/i },
  { label: "Integration", matches: /integration|api|webhook|endpoint/i },
  {
    label: "Feature request",
    matches: /feature ?request|feature|request|wish/i,
  },
  { label: "Documentation", matches: /doc(s|umentation)|guide|readme/i },
  { label: "Mobile", matches: /mobile|ios|android/i },
  { label: "Notifications", matches: /notification|alert/i },
  { label: "Bug report", matches: /bug|defect|regression/i },
  { label: "Accessibility", matches: /accessibility|a11y/i },
  { label: "Praise", matches: /praise|kudos/i },
];

export function normaliseCategory(category: string): string {
  const primary = category.split(",")[0]?.trim() ?? category;
  const match = aliases.find((entry) => entry.matches.test(primary));
  if (match) return match.label;
  // Fall back to the raw label but with predictable capitalisation.
  return primary.charAt(0).toUpperCase() + primary.slice(1);
}
