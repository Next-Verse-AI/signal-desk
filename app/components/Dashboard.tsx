"use client";

import {
  Bell,
  CircleHelp,
  Filter,
  Inbox,
  LayoutDashboard,
  ListTree,
  MessageSquareText,
  Search,
  Settings,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { FeedbackDetail } from "@/app/components/FeedbackDetail";
import { FeedbackList } from "@/app/components/FeedbackList";
import { StatsBar } from "@/app/components/StatsBar";
import {
  categoryForDisplay,
  collectSettledValues,
  filterAndSortFeedback,
  type InboxSort,
  type InboxStatusFilter,
  type InboxUrgencyFilter,
} from "@/app/lib/inbox";
import type { DashboardStats, FeedbackItem } from "@/app/lib/types";

export function Dashboard() {
  const [feedback, setFeedback] = useState<FeedbackItem[] | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<InboxStatusFilter>("all");
  const [urgencyFilter, setUrgencyFilter] =
    useState<InboxUrgencyFilter>("all");
  const [sort, setSort] = useState<InboxSort>("newest");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackWarning, setFeedbackWarning] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        const indexResponse = await fetch("/api/feedback", {
          signal: controller.signal,
        });
        if (!indexResponse.ok) throw new Error("Feedback index failed to load.");

        const index = (await indexResponse.json()) as {
          items: Array<{ id: string }>;
        };
        const detailResults = await Promise.allSettled(
          index.items.map(async (reference) => {
            const itemResponse = await fetch(`/api/feedback/${reference.id}`, {
              signal: controller.signal,
            });
            if (!itemResponse.ok) {
              throw new Error(`Feedback ${reference.id} failed to load.`);
            }
            const payload = (await itemResponse.json()) as {
              item: FeedbackItem;
            };
            return payload.item;
          }),
        );
        if (controller.signal.aborted) return;

        const {
          values: loadedFeedback,
          rejectedCount,
        } = collectSettledValues(detailResults);

        if (index.items.length > 0 && loadedFeedback.length === 0) {
          throw new Error("All feedback details failed to load.");
        }

        setFeedback(loadedFeedback);
        setSelectedId(loadedFeedback[0]?.id ?? null);
        setFeedbackWarning(
          rejectedCount > 0
            ? `${rejectedCount} ${
                rejectedCount === 1 ? "message" : "messages"
              } couldn’t be loaded. Showing the rest.`
            : null,
        );
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFeedbackError("We couldn’t load the feedback inbox. Try again.");
      }
    }

    async function loadStats() {
      try {
        const response = await fetch("/api/stats", {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const payload = (await response.json()) as { stats: DashboardStats };
        setStats(payload.stats);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          console.error("Dashboard stats failed to load.", error);
        }
      }
    }

    void loadDashboard();
    void loadStats();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const visibleFeedback = useMemo(() => {
    if (!feedback) return null;
    return filterAndSortFeedback(feedback, {
      query,
      status: statusFilter,
      urgency: urgencyFilter,
      sort,
    });
  }, [feedback, query, sort, statusFilter, urgencyFilter]);

  const selectedFeedback =
    visibleFeedback?.find((item) => item.id === selectedId) ??
    visibleFeedback?.[0] ??
    null;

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
            <ListTree size={17} /> Routing rules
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
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search messages…"
              />
              <kbd>Ctrl/⌘ K</kbd>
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
              <span className="rules-status">
                <i /> Rules active
              </span>
            </div>
          </div>

          <div className="inbox-controls" aria-label="Inbox filters">
            <span className="filter-label">
              <Filter size={14} aria-hidden="true" /> Refine
            </span>
            <label>
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as InboxStatusFilter)
                }
              >
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="reviewed">Reviewed</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label>
              <span>Urgency</span>
              <select
                value={urgencyFilter}
                onChange={(event) =>
                  setUrgencyFilter(event.target.value as InboxUrgencyFilter)
                }
              >
                <option value="all">All urgency</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
            <label className="sort-control">
              <span>Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as InboxSort)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="urgency">Highest urgency</option>
                <option value="waiting">Longest waiting</option>
              </select>
            </label>
          </div>

          {feedbackWarning && (
            <div
              className="partial-load-warning"
              role="status"
              aria-live="polite"
            >
              {feedbackWarning}
            </div>
          )}

          <div className="inbox-grid">
            <div className="feedback-column">
              <FeedbackList
                items={visibleFeedback}
                selectedId={selectedFeedback?.id ?? null}
                categoryForDisplay={categoryForDisplay}
                error={feedbackError}
                onSelect={setSelectedId}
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
