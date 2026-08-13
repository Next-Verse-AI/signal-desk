"use client";

import {
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  ListChecks,
  Mail,
  MoreHorizontal,
  Play,
} from "lucide-react";
import { useState } from "react";

import type { Classification, FeedbackItem } from "@/app/lib/types";

interface FeedbackDetailProps {
  item: FeedbackItem | null;
  categoryForDisplay: (category: string) => string;
}

export function FeedbackDetail({
  item,
  categoryForDisplay,
}: FeedbackDetailProps) {
  const [classification, setClassification] = useState<Classification | null>(
    null,
  );
  const [isClassifying, setIsClassifying] = useState(false);

  if (!item) {
    return (
      <aside className="detail-panel detail-panel-empty">
        <span>Select a message to inspect it.</span>
      </aside>
    );
  }

  async function runClassification() {
    setIsClassifying(true);
    const response = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feedbackId: item?.id }),
    });
    const payload = (await response.json()) as {
      classification: Classification;
    };
    setClassification(payload.classification);
    setIsClassifying(false);
  }

  return (
    <aside className="detail-panel">
      <div className="detail-toolbar">
        <span>MESSAGE / {item.id.toUpperCase()}</span>
        <div>
          <button aria-label="Copy link"><Copy size={15} /></button>
          <button aria-label="More actions"><MoreHorizontal size={17} /></button>
        </div>
      </div>

      <div className="detail-scroll">
        <div className="customer-header">
          <div className="detail-avatar">
            {item.customer.split(" ").map((part) => part[0]).join("").slice(0, 2)}
          </div>
          <div>
            <h4>{item.customer}</h4>
            <p>{item.company}</p>
          </div>
          <span className={`status-marker status-${item.status}`}>
            <i /> {item.status}
          </span>
        </div>

        <div className="message-card">
          <div className="message-meta">
            <span><Mail size={14} /> {item.email}</span>
            <time>{new Date(item.createdAt).toLocaleString("en-GB")}</time>
          </div>
          <blockquote dir="auto">“{item.feedback}”</blockquote>
        </div>

        <div className="signal-facts">
          <div>
            <span>Category</span>
            <strong>{categoryForDisplay(item.category)}</strong>
          </div>
          <div>
            <span>Sentiment</span>
            <strong className={`sentiment-${item.sentiment}`}>
              <i /> {item.sentiment}
            </strong>
          </div>
          <div>
            <span>Urgency</span>
            <strong>{item.urgency}</strong>
          </div>
          <div>
            <span>Waiting</span>
            <strong><Clock3 size={14} /> {formatWait(item.waitMinutes)}</strong>
          </div>
        </div>

        <section className="automation-review-card">
          <div className="automation-review-heading">
            <div className="automation-glyph"><ListChecks size={18} /></div>
            <div>
              <span>AUTOMATED REVIEW</span>
              <h5>Routing analysis</h5>
            </div>
            {classification && <span className="analysis-done"><Check size={12} /> Done</span>}
          </div>

          {classification ? (
            <div className="classification-result">
              <p>{classification.summary}</p>
              <div>
                <span>{classification.category}</span>
                <span>{classification.urgency} urgency</span>
                <span>{classification.sentiment}</span>
              </div>
              <small>via {classification.provider}</small>
            </div>
          ) : (
            <p className="automation-review-copy">
              Run the routing rules to summarize and classify this message.
            </p>
          )}

          <button
            className="classify-button"
            onClick={runClassification}
            disabled={isClassifying}
          >
            <Play size={15} />
            {isClassifying ? "Running rules…" : "Run automated review"}
            <ArrowUpRight size={15} />
          </button>
        </section>
      </div>
    </aside>
  );
}

function formatWait(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
