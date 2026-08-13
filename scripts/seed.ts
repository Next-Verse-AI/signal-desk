import type {
  FeedbackItem,
  FeedbackSource,
  FeedbackStatus,
  Sentiment,
} from "../app/lib/types";
import { replaceFeedback } from "../app/lib/db";

const customers = [
  ["Maya Chen", "Northstar Labs"],
  ["Owen Patel", "Fieldnote"],
  ["Lucía Ramos", "Cala Health"],
  ["Jon Bell", "Anvil Works"],
  ["Noor Haddad", "Mira Studio"],
  ["Émile Laurent", "Boreal Systems"],
  ["Aisha Okafor", "Lumen Freight"],
  ["Samira Khan", "Kindred Finance"],
  ["Theo Martin", "Juniper Cloud"],
  ["Iris Walker", "Paper Kite"],
  ["Daniel Cho", "Relay Commerce"],
  ["Priya Shah", "Orbit Schools"],
] as const;

const messages = [
  "We have been locked out of the admin workspace since this morning. The reset email never arrives and our launch is today.",
  "Love the new activity timeline — it finally gives our support team the context they need 🎉",
  "I was charged twice for the annual plan. Finance needs the duplicate payment reversed before close of business.",
  "Exporting 20,000 rows freezes the page, then returns an empty CSV after about six minutes.",
  "Could you add SAML group mapping? It would save us a lot of manual work during onboarding.",
  "The mobile app says my subscription is expired even though the web app shows it as active.",
  "شكراً للفريق، لكن الفاتورة تظهر مبلغاً غير صحيح ولا أستطيع تنزيل نسخة مصححة.",
  "The documentation example uses an endpoint that returns 404. I eventually found the new route in a changelog.",
  "Search is much faster now. The keyboard shortcut is a particularly nice touch.",
  "We deleted a teammate yesterday but they can still open shared links. Please treat this as a security issue.",
  "Invites to addresses containing a plus sign never arrive, although the UI says they were sent.",
  "The dashboard total is different from the number in the downloaded report. Which one should I trust?",
  "Notifications arrive around 03:00 instead of during our configured business hours in Singapore.",
  "Your agent marked a refund request as product feedback. That sent it to the wrong team for two days.",
  "The integration is easy to set up and the webhook logs are excellent. Nicely done.",
  "Our account is showing another company's project name for a few seconds after login.",
  "I cannot paste 👨‍👩‍👧‍👦 into the customer name field; everything after the emoji disappears.",
  "הדוח השבועי מוצג משמאל לימין וקשה מאוד לקרוא את ההערות בעברית.",
  "We need a way to bulk archive old alerts. Doing this one row at a time is painful.",
  "The API returned 429s for twelve minutes but the status page stayed green.",
  "Can someone explain why our usage jumped 40%? There is no project-level breakdown on the invoice.",
  "The onboarding checklist was clear and we were live in under an hour.",
  "Passwordless login opens the app, then immediately sends me back to the sign-in page.",
  "A zero-width character in our campaign name makes the whole row impossible to select: launch‍week.",
] as const;

const categories = [
  "Account access",
  "Product feedback",
  "billing",
  "Performance",
  "Feature request",
  "Mobile",
  "Payment issue",
  "Documentation",
  "Product",
  "Security, Account",
  "Login issue",
  "Analytics",
  "Notifications",
  "AI classification",
  "Integration",
  "security",
  "Bug report",
  "Accessibility",
  "Feature Request",
  "Reliability, API",
  "Billing",
  "Praise",
  "Authentication",
  "Bug, Unicode",
] as const;

const sentiments: Sentiment[] = [
  "negative",
  "positive",
  "negative",
  "negative",
  "neutral",
  "negative",
  "negative",
  "neutral",
  "positive",
  "negative",
  "negative",
  "negative",
  "negative",
  "negative",
  "positive",
  "negative",
  "negative",
  "negative",
  "neutral",
  "negative",
  "negative",
  "positive",
  "negative",
  "negative",
];

function localTimestamp(hoursAgo: number) {
  const date = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`;
}

function buildFeedback(): FeedbackItem[] {
  return Array.from({ length: 48 }, (_, index) => {
    const templateIndex = index % messages.length;
    const [customer, company] = customers[index % customers.length];
    const sentiment = sentiments[templateIndex];
    const source = (["email", "web", "chat", "app"] as FeedbackSource[])[
      index % 4
    ];
    const status = (["new", "new", "reviewed", "new", "archived"] as FeedbackStatus[])[
      index % 5
    ];
    const waitMinutes = 18 + ((index * 47) % 920);
    const slaHours = [2, 4, 8, 24][index % 4];
    const urgency = ["medium", "low", "high", "medium", "critical"][
      index % 5
    ];
    const messageSuffix =
      index >= messages.length
        ? ` Follow-up ${Math.floor(index / messages.length) + 1}: we still need an update.`
        : "";

    return {
      id: `fb-${String(index + 1).padStart(3, "0")}`,
      customer,
      company,
      email: `${customer.toLowerCase().replaceAll(" ", ".").normalize("NFD").replace(/[\u0300-\u036f]/g, "")}@${company.toLowerCase().replaceAll(" ", "").replace(/[^a-z]/g, "")}.example`,
      feedback: `${messages[templateIndex]}${messageSuffix}`,
      category: categories[templateIndex],
      urgency,
      sentiment,
      sentimentScore:
        sentiment === "positive" ? 0.82 : sentiment === "negative" ? -0.78 : 0.08,
      status,
      createdAt: localTimestamp(3 + index * 5),
      source,
      waitMinutes,
      slaHours,
      tags: categories[templateIndex].split(", "),
    };
  });
}

replaceFeedback(buildFeedback());
console.log("Seeded 48 customer feedback items in data/feedback.db");
