import { ArrowDownRight, ArrowUpRight, Clock3, Layers3 } from "lucide-react";

import type { DashboardStats } from "@/app/lib/types";

export function StatsBar({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return null;

  return (
    <section className="stats-grid" aria-label="Feedback summary">
      <article className="stat-card stat-card-ink">
        <div className="stat-card-label">
          <span>Open signals</span>
          <Layers3 size={17} />
        </div>
        <strong>{stats.open}</strong>
        <p>
          <span className="trend-up"><ArrowUpRight size={13} /> 12%</span> from last week
        </p>
      </article>
      <article className="stat-card">
        <div className="stat-card-label">
          <span>Positive this week</span>
          <span className="stat-index">01</span>
        </div>
        <strong>{stats.positivePercent}%</strong>
        <p>
          <span className="trend-down"><ArrowDownRight size={13} /> 4%</span> from last week
        </p>
      </article>
      <article className="stat-card">
        <div className="stat-card-label">
          <span>Average wait</span>
          <Clock3 size={17} />
        </div>
        <strong>{formatWait(stats.averageWaitMinutes)}</strong>
        <p>Across all incoming channels</p>
      </article>
      <article className="stat-card stat-card-chart">
        <div className="stat-card-label">
          <span>Signal volume</span>
          <span className="stat-index">7 DAYS</span>
        </div>
        <div className="mini-bars" aria-hidden="true">
          {stats.dailyVolume.map((entry, index) => (
            <span
              key={`${entry.day}-${index}`}
              style={{ height: `${22 + entry.count * 7}px` }}
            />
          ))}
        </div>
        <p>{stats.total} messages collected</p>
      </article>
    </section>
  );
}

function formatWait(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${remainder}m`;
}
