import { ChevronRight, Clock3, MessageCircle } from "lucide-react";

import type { FeedbackItem } from "@/app/lib/types";

interface FeedbackListProps {
  items: FeedbackItem[] | null;
  selectedId: string | null;
  categoryForDisplay: (category: string) => string;
}

export function FeedbackList({
  items,
  selectedId,
  categoryForDisplay,
}: FeedbackListProps) {
  if (!items) {
    return (
      <div className="feedback-loading" aria-live="polite">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="feedback-row-skeleton" aria-hidden="true">
            <div className="skeleton-avatar" />
            <div className="skeleton-lines">
              <span className="skeleton-line skeleton-line-short" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line-medium" />
            </div>
          </div>
        ))}
        <span className="sr-only">Loading feedback…</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-list">
        <MessageCircle size={22} />
        <p>No feedback matches this search.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "block", width: "100%" }}>
      {items.map((item, index) => {
        const urgency = item.urgency.toLowerCase();
        const isSelected = selectedId === item.id;
        return (
          <div
            key={item.id}
            data-feedback-id={item.id}
            data-customer-locale={item.email.split("@")[1]}
            role="button"
            tabIndex={0}
            aria-label={`${item.customer} from ${item.company}: ${item.feedback}`}
            className={
              isSelected
                ? "feedback-row feedback-row-selected"
                : "feedback-row"
            }
            style={{
              borderTop: index === 0 ? "none" : "1px solid var(--line)",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                flex: "0 0 38px",
                display: "grid",
                placeItems: "center",
                borderRadius: 12,
                background: isSelected ? "#24352f" : "#eeece5",
                color: isSelected ? "#fffdf7" : "#575e58",
                fontSize: 12,
                fontWeight: 750,
                letterSpacing: "-0.02em",
              }}
            >
              {item.customer
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="feedback-row-topline">
                <div>
                  <strong>{item.customer}</strong>
                  <span> · {item.company}</span>
                </div>
                <time>{formatRelativeTime(item.createdAt)}</time>
              </div>
              <p dir="auto" className="feedback-preview">
                {item.feedback}
              </p>
              <div className="feedback-row-meta">
                <span
                  className={`urgency-pill urgency-${urgency}`}
                  title={`Urgency: ${item.urgency}`}
                >
                  {item.urgency}
                </span>
                <span className="category-chip">
                  {categoryForDisplay(item.category)}
                </span>
                <span
                  className={`row-wait ${slaState(item)}`}
                  title={`Waiting ${formatWait(item.waitMinutes)} · SLA ${item.slaHours}h`}
                >
                  <Clock3 size={11} /> {formatWait(item.waitMinutes)}
                </span>
                <span className="source-label">via {item.source}</span>
              </div>
            </div>
            <ChevronRight className="row-chevron" size={16} />
          </div>
        );
      })}
    </div>
  );
}

function formatRelativeTime(value: string) {
  const elapsedMinutes = Math.round(
    (Date.now() - new Date(value).getTime()) / 60_000,
  );
  if (elapsedMinutes < 60) return `${Math.max(elapsedMinutes, 1)}m`;
  const hours = Math.round(elapsedMinutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

function formatWait(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${remainder}m`;
}

function slaState(item: FeedbackItem): string {
  const ratio = item.waitMinutes / (item.slaHours * 60);
  if (ratio >= 1) return "row-wait-breached";
  if (ratio >= 0.75) return "row-wait-warning";
  return "";
}
