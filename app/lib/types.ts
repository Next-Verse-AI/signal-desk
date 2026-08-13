export type FeedbackStatus = "new" | "reviewed" | "archived";
export type FeedbackSource = "email" | "web" | "chat" | "app";
export type Sentiment = "positive" | "neutral" | "negative";

export interface FeedbackItem {
  id: string;
  customer: string;
  company: string;
  email: string;
  feedback: string;
  category: string;
  urgency: string;
  sentiment: Sentiment;
  sentimentScore: number;
  status: FeedbackStatus;
  createdAt: string;
  source: FeedbackSource;
  waitMinutes: number;
  slaHours: number;
  tags: string[];
}

export interface DashboardStats {
  total: number;
  open: number;
  positivePercent: number;
  averageWaitMinutes: number;
  categoryCounts: Array<{ category: string; count: number }>;
  dailyVolume: Array<{ day: string; count: number }>;
}

export interface Classification {
  category: string;
  urgency: string;
  sentiment: string;
  summary: string;
  provider: "openrouter" | "demo";
}
