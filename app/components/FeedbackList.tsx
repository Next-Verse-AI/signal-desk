import { ChevronRight, MessageCircle } from "lucide-react";

import { categoryTone } from "@/app/lib/inbox";
import type { FeedbackItem } from "@/app/lib/types";

interface FeedbackListProps {
  items: FeedbackItem[] | null;
  selectedId: string | null;
  categoryForDisplay: (category: string) => string;
  error: string | null;
  onSelect: (id: string) => void;
}

export function FeedbackList({
  items,
  selectedId,
  categoryForDisplay,
  error,
  onSelect,
}: FeedbackListProps) {
  if (error) {
    return (
      <div className="empty-list empty-list-error" role="alert">
        <MessageCircle size={22} />
        <p>{error}</p>
      </div>
    );
  }

  if (!items) {
    return (
      <div className="feedback-loading" aria-label="Loading feedback">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="feedback-skeleton" key={index} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-list">
        <MessageCircle size={22} />
        <p>No feedback matches these filters.</p>
      </div>
    );
  }

  return (
    <div className="feedback-list">
      {items.map((item) => (
        <button
          type="button"
          key={item.id}
          data-feedback-id={item.id}
          data-customer-locale={item.email.split("@")[1]}
          aria-pressed={selectedId === item.id}
          onClick={() => onSelect(item.id)}
          className={
            selectedId === item.id
              ? "feedback-row feedback-row-selected"
              : "feedback-row"
          }
        >
          <span className="feedback-avatar">
            {item.customer
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)}
          </span>
          <span className="feedback-row-content">
            <span className="feedback-row-topline">
              <span>
                <strong>{item.customer}</strong>
                <span className="company-name"> · {item.company}</span>
              </span>
              <time>{formatRelativeTime(item.createdAt)}</time>
            </span>
            <span dir="auto" className="feedback-preview">
              {item.feedback}
            </span>
            <span className="feedback-row-meta">
              <span
                className={`category-chip category-${categoryTone(item.category)}`}
              >
                {categoryForDisplay(item.category)}
              </span>
              <span
                className={`urgency-chip urgency-${item.urgency.toLowerCase()}`}
              >
                {item.urgency}
              </span>
              <span className={`row-status row-status-${item.status}`}>
                <i /> {item.status}
              </span>
              <span className="wait-label">{formatWait(item.waitMinutes)}</span>
              <span className="source-label">via {item.source}</span>
            </span>
          </span>
          <ChevronRight className="row-chevron" size={16} />
        </button>
      ))}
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
  return hours ? `${hours}h ${minutes % 60}m wait` : `${minutes}m wait`;
}
