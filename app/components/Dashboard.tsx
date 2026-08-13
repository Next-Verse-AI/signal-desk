"use client";

import {
  Bell,
  CircleHelp,
  Inbox,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { FeedbackDetail } from "@/app/components/FeedbackDetail";
import { FeedbackList } from "@/app/components/FeedbackList";
import { StatsBar } from "@/app/components/StatsBar";
import type { DashboardStats, FeedbackItem } from "@/app/lib/types";

function categoryForDisplay(category: string) {
  const value = category.toLowerCase();
  if (value.includes("billing") || value.includes("payment")) return "Billing";
  if (
    value.includes("account") ||
    value.includes("login") ||
    value.includes("authentication")
  ) {
    return "Account";
  }
  if (value.includes("feature")) return "Feature request";
  return category.split(",")[0];
}

export function Dashboard() {
  const clientSideApiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  const [feedback, setFeedback] = useState<FeedbackItem[] | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const indexResponse = await fetch("/api/feedback");
      const index = (await indexResponse.json()) as {
        items: Array<{ id: string }>;
      };
      const loadedFeedback: FeedbackItem[] = [];

      for (const reference of index.items) {
        const itemResponse = await fetch(`/api/feedback/${reference.id}`);
        const payload = (await itemResponse.json()) as { item: FeedbackItem };
        loadedFeedback.push(payload.item);
      }

      setFeedback(loadedFeedback);
      setSelectedId(loadedFeedback[0]?.id ?? null);
    }

    async function loadStats() {
      const response = await fetch("/api/stats");
      const payload = (await response.json()) as { stats: DashboardStats };
      setStats(payload.stats);
    }

    void loadDashboard();
    void loadStats();
  }, []);

  const visibleFeedback = useMemo(() => {
    if (!feedback) return null;
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return feedback;

    return feedback.filter((item) =>
      [item.customer, item.company, item.feedback, item.category]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [feedback, query]);

  const selectedFeedback =
    feedback?.find((item) => item.id === selectedId) ?? null;

  function handleListAction(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const feedbackRow = target.closest<HTMLElement>("[data-feedback-id]");
    if (feedbackRow?.dataset.feedbackId) {
      setSelectedId(feedbackRow.dataset.feedbackId);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <svg
            className="brand-mark"
            viewBox="0 0 778.84 662.14"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Next Verse"
          >
            <polygon
              fill="#E5E6F3"
              points="574.68 212.71 430.24 304.98 144.46 172.57 144.46 487.53 .02 579.8 0 73.81 115.54 0 574.68 212.71"
            />
            <polygon
              fill="#E5E6F3"
              points="778.84 82.32 634.4 174.59 634.4 489.55 348.62 357.14 204.18 449.41 663.27 662.14 778.82 588.33 778.84 82.32"
            />
          </svg>
          <div>
            <div className="brand-name">Next Verse</div>
            <div className="brand-caption">Signal Desk</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <a href="#" className="nav-link">
            <LayoutDashboard size={17} /> Overview
          </a>
          <a href="#inbox" className="nav-link nav-link-active">
            <Inbox size={17} /> Feedback
            <span className="nav-count">{stats?.open ?? "—"}</span>
          </a>
          <a href="#" className="nav-link">
            <MessageSquareText size={17} /> Saved views
          </a>
          <a href="#" className="nav-link">
            <Sparkles size={17} /> AI rules
          </a>
        </nav>

        <div className="sidebar-foot">
          <a href="#" className="nav-link">
            <CircleHelp size={17} /> Help centre
          </a>
          <a href="#" className="nav-link">
            <Settings size={17} /> Settings
          </a>
          <div className="profile-card">
            <div className="avatar">AK</div>
            <div>
              <strong>Alex Kim</strong>
              <span>Support lead</span>
            </div>
            <span className="presence-dot" title="Online" />
          </div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <div className="eyebrow">NEXT VERSE / OPERATIONS</div>
            <h1>Customer signal</h1>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} aria-hidden="true" />
              <label className="sr-only" htmlFor="feedback-search">
                Search feedback
              </label>
              <input
                id="feedback-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search messages…"
              />
              <kbd>⌘ K</kbd>
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={18} />
              <span className="notification-pip" />
            </button>
          </div>
        </header>

        <section className="dashboard-intro">
          <div>
            <p className="section-kicker">THE PULSE</p>
            <h2>What customers are telling us</h2>
            <p className="section-copy">
              One place to review, classify, and route every customer signal.
            </p>
          </div>
          <div className="sync-status">
            <span /> Live sync
          </div>
        </section>

        <StatsBar stats={stats} />

        <section className="inbox-frame" id="inbox">
          <div className="inbox-heading">
            <div>
              <span className="section-kicker">INCOMING</span>
              <h3>Feedback inbox</h3>
            </div>
            <div className="inbox-meta">
              <span>{visibleFeedback?.length ?? "—"} messages</span>
              <span className="ai-status" data-provider-key={clientSideApiKey}>
                <i /> AI connected
              </span>
            </div>
          </div>

          <div className="inbox-grid">
            <div className="feedback-column" onClick={handleListAction}>
              <FeedbackList
                items={visibleFeedback}
                selectedId={selectedId}
                categoryForDisplay={categoryForDisplay}
              />
            </div>
            <FeedbackDetail
              key={selectedFeedback?.id ?? "empty"}
              item={selectedFeedback}
              categoryForDisplay={categoryForDisplay}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
