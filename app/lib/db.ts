import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

import type { FeedbackItem } from "@/app/lib/types";

const databasePath =
  process.env.FEEDBACK_DB_PATH ??
  path.join(process.cwd(), "data", "feedback.db");

type DatabaseStore = typeof globalThis & {
  signalDeskDatabase?: Database.Database;
};

const globalStore = globalThis as DatabaseStore;

function openDatabase() {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  return database;
}

export function getDatabase() {
  if (!globalStore.signalDeskDatabase) {
    globalStore.signalDeskDatabase = openDatabase();
  }

  ensureSchema(globalStore.signalDeskDatabase);
  return globalStore.signalDeskDatabase;
}

function ensureSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS feedback_items (
      id TEXT PRIMARY KEY,
      customer TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT NOT NULL,
      feedback TEXT NOT NULL,
      category TEXT NOT NULL,
      urgency TEXT NOT NULL,
      sentiment TEXT NOT NULL,
      sentiment_score REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL,
      source TEXT NOT NULL,
      wait_minutes INTEGER NOT NULL,
      sla_hours INTEGER NOT NULL,
      tags TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      item_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      details TEXT,
      FOREIGN KEY (item_id) REFERENCES feedback_items(id)
    );
  `);
}

interface FeedbackRow {
  id: string;
  customer: string;
  company: string;
  email: string;
  feedback: string;
  category: string;
  urgency: string;
  sentiment: FeedbackItem["sentiment"];
  sentiment_score: number;
  status: FeedbackItem["status"];
  created_at: string;
  source: FeedbackItem["source"];
  wait_minutes: number;
  sla_hours: number;
  tags: string;
}

function mapFeedbackRow(row: FeedbackRow): FeedbackItem {
  return {
    id: row.id,
    customer: row.customer,
    company: row.company,
    email: row.email,
    feedback: row.feedback,
    category: row.category,
    urgency: row.urgency,
    sentiment: row.sentiment,
    sentimentScore: row.sentiment_score,
    status: row.status,
    createdAt: row.created_at,
    source: row.source,
    waitMinutes: row.wait_minutes,
    slaHours: row.sla_hours,
    tags: JSON.parse(row.tags) as string[],
  };
}

export function listFeedbackIds() {
  return getDatabase()
    .prepare("SELECT id FROM feedback_items ORDER BY created_at DESC")
    .all() as Array<{ id: string }>;
}

export function getFeedbackById(id: string) {
  const row = getDatabase()
    .prepare("SELECT * FROM feedback_items WHERE id = ?")
    .get(id) as FeedbackRow | undefined;

  return row ? mapFeedbackRow(row) : null;
}

export function listAllFeedback() {
  const rows = getDatabase()
    .prepare("SELECT * FROM feedback_items ORDER BY created_at DESC")
    .all() as FeedbackRow[];

  return rows.map(mapFeedbackRow);
}

export function replaceFeedback(items: FeedbackItem[]) {
  const database = getDatabase();
  const insertFeedback = database.prepare(`
    INSERT INTO feedback_items (
      id, customer, company, email, feedback, category, urgency,
      sentiment, sentiment_score, status, created_at, source,
      wait_minutes, sla_hours, tags
    ) VALUES (
      @id, @customer, @company, @email, @feedback, @category, @urgency,
      @sentiment, @sentimentScore, @status, @createdAt, @source,
      @waitMinutes, @slaHours, @tags
    )
  `);

  const replaceAll = database.transaction((feedbackItems: FeedbackItem[]) => {
    database.prepare("DELETE FROM audit_log").run();
    database.prepare("DELETE FROM feedback_items").run();

    for (const item of feedbackItems) {
      insertFeedback.run({ ...item, tags: JSON.stringify(item.tags) });
    }
  });

  replaceAll(items);
}
