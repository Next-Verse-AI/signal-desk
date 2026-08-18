import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { FeedbackItem } from "../app/lib/types";

let database: typeof import("../app/lib/db");
let temporaryDirectory: string;

function buildItem(
  id: string,
  createdAt: string,
  overrides: Partial<FeedbackItem> = {},
): FeedbackItem {
  return {
    id,
    customer: "Test Customer",
    company: "Test Co",
    email: "test.customer@example.com",
    feedback: "A message.",
    category: "Product feedback",
    urgency: "medium",
    sentiment: "neutral",
    sentimentScore: 0,
    status: "new",
    createdAt,
    source: "email",
    waitMinutes: 10,
    slaHours: 4,
    tags: ["Product feedback"],
    ...overrides,
  };
}

beforeAll(async () => {
  temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), "signal-desk-db-"),
  );
  // db.ts resolves the database path once at module load.
  process.env.FEEDBACK_DB_PATH = path.join(temporaryDirectory, "feedback.db");
  database = await import("../app/lib/db");
});

afterAll(() => {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
});

describe("feedback store", () => {
  it("returns feedback newest first", () => {
    database.replaceFeedback([
      buildItem("fb-old", "2026-01-01 09:00:00"),
      buildItem("fb-new", "2026-03-01 09:00:00"),
      buildItem("fb-mid", "2026-02-01 09:00:00"),
    ]);

    // The dashboard selects feedback[0] as the opening message, so this
    // ordering decides which message an agent sees first.
    expect(database.listAllFeedback().map((item) => item.id)).toEqual([
      "fb-new",
      "fb-mid",
      "fb-old",
    ]);
  });

  it("round-trips multi-value tags through storage", () => {
    database.replaceFeedback([
      buildItem("fb-tags", "2026-01-01 09:00:00", {
        category: "Reliability, API",
        tags: ["Reliability", "API"],
      }),
    ]);

    expect(database.listAllFeedback()[0].tags).toEqual(["Reliability", "API"]);
  });

  it("preserves customer text exactly", () => {
    const original = "الفاتورة غير صحيحة 😡 café launch‍week";

    database.replaceFeedback([
      buildItem("fb-unicode", "2026-01-01 09:00:00", { feedback: original }),
    ]);

    expect(database.listAllFeedback()[0].feedback).toBe(original);
  });
});
