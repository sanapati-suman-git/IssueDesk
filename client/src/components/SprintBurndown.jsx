import { useEffect, useMemo, useState } from "react";
import { getSprintBurndown } from "../services/api.js";
import "./SprintBurndown.css";

const WIDTH = 720;
const HEIGHT = 260;
const PADDING = { top: 20, right: 24, bottom: 42, left: 42 };

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function makePath(points, key, maxValue) {
  if (!points.length) return "";

  const chartWidth = WIDTH - PADDING.left - PADDING.right;
  const chartHeight = HEIGHT - PADDING.top - PADDING.bottom;

  return points.map((point, index) => {
    const x = PADDING.left +
      (points.length === 1 ? chartWidth / 2 : index / (points.length - 1) * chartWidth);

    const value = Math.max(0, Number(point[key]) || 0);
    const y = PADDING.top + chartHeight -
      (maxValue === 0 ? 0 : value / maxValue * chartHeight);

    return `${index === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");
}

function SprintBurndown({ sprintId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBurndown() {
      setLoading(true);
      setError("");

      try {
        const result = await getSprintBurndown(sprintId);
        if (active) setData(result);
      } catch (err) {
        if (active) setError(err.message || "Unable to load sprint analytics.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBurndown();

    return () => {
      active = false;
    };
  }, [sprintId]);

  const points = useMemo(() => {
    return Array.isArray(data?.burndown) ? data.burndown : [];
  }, [data]);

  const rawMaxValue = Math.max(
    1,
    ...points.map((point) => Number(point.total) || 0),
    ...points.map((point) => Number(point.remaining) || 0),
    ...points.map((point) => Number(point.idealRemaining) || 0)
  );

  const tickStep = Math.max(1, Math.ceil(rawMaxValue / 5));
  const maxValue = Math.ceil(rawMaxValue / tickStep) * tickStep;
  const yAxisTicks = [];

  for (let tick = 0; tick <= maxValue; tick += tickStep) {
    yAxisTicks.push(tick);
  }

  const latest = points.length ? points[points.length - 1] : null;
  const summary = data?.summary || {};
  const initialScope = summary.initialScope ?? summary.currentScope ?? points[0]?.total ?? 0;
  const remaining = summary.remaining ?? summary.currentRemaining ?? latest?.remaining ?? 0;
  const completed = summary.completed ?? summary.currentCompleted ?? latest?.completed ?? 0;
  const progress = initialScope > 0
    ? Math.round((completed / initialScope) * 100)
    : 0;

  if (loading) {
    return (
      <section className="burndown-panel">
        <p className="muted">Loading sprint burndown...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="burndown-panel">
        <div className="burndown-heading">
          <div>
            <h3>Sprint burndown</h3>
            <p className="muted">Work progress over time</p>
          </div>
        </div>
        <p className="error-message">{error}</p>
      </section>
    );
  }

  return (
    <section className="burndown-panel">
      <div className="burndown-heading">
        <div>
          <span className="eyebrow">SPRINT ANALYTICS</span>
          <h3>Sprint burndown</h3>
          <p className="muted">Actual remaining work compared with the ideal plan.</p>
        </div>
        <span className="burndown-period">
          {points.length ? `${points.length} tracking days` : "No tracking data"}
        </span>
      </div>

      <div className="burndown-metrics">
        <article>
          <span>Initial scope</span>
          <strong>{initialScope}</strong>
        </article>
        <article>
          <span>Completed</span>
          <strong>{completed}</strong>
        </article>
        <article>
          <span>Remaining</span>
          <strong>{remaining}</strong>
        </article>
        <article>
          <span>Completion</span>
          <strong>{progress}%</strong>
        </article>
      </div>

      {!data?.tracking?.complete && (
        <div className="burndown-warning">
          <strong>Historical tracking is incomplete.</strong>
          <span>
            Some issue membership events do not have a status snapshot.
            The chart may not represent the full sprint history.
          </span>
        </div>
      )}

      {points.length === 0 ? (
        <div className="burndown-empty">
          <h4>No burndown data yet</h4>
          <p>
            The chart will appear when sprint tracking data is available.
            Add issues and update their statuses to build the history.
          </p>
        </div>
      ) : (
        <>
          <div className="burndown-chart-wrap">
            <svg
              className="burndown-chart"
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              role="img"
              aria-label="Sprint burndown chart showing actual and ideal remaining issues"
            >
              {yAxisTicks.map((tick) => {
                const fraction = tick / maxValue;
                const y = PADDING.top +
                  (HEIGHT - PADDING.top - PADDING.bottom) * (1 - fraction);

                return (
                  <g key={tick}>
                    <line
                      x1={PADDING.left}
                      y1={y}
                      x2={WIDTH - PADDING.right}
                      y2={y}
                      className="burndown-gridline"
                    />
                    <text
                      x={PADDING.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="burndown-axis-label"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <path
                d={makePath(points, "idealRemaining", maxValue)}
                className="burndown-ideal-line"
              />
              <path
                d={makePath(points, "remaining", maxValue)}
                className="burndown-actual-line"
              />

              {points.length === 1 && (() => {
                const point = points[0];
                const chartWidth = WIDTH - PADDING.left - PADDING.right;
                const chartHeight = HEIGHT - PADDING.top - PADDING.bottom;
                const x = PADDING.left + chartWidth / 2;

                const idealValue = Math.max(
                  0,
                  Number(point.idealRemaining) || 0
                );
                const actualValue = Math.max(
                  0,
                  Number(point.remaining) || 0
                );

                const idealY = PADDING.top + chartHeight -
                  (idealValue / maxValue * chartHeight);
                const actualY = PADDING.top + chartHeight -
                  (actualValue / maxValue * chartHeight);

                return (
                  <g className="burndown-single-day-markers">
                    <circle
                      cx={x}
                      cy={idealY}
                      r="5"
                      fill="#9ca3af"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={x + 12}
                      y={idealY + 4}
                      fill="#6b7280"
                      fontSize="12"
                      fontWeight="600"
                    >
                      Ideal {idealValue}
                    </text>
                    <text
                      x={x + 12}
                      y={actualY + 4}
                      fill="#2563eb"
                      fontSize="12"
                      fontWeight="600"
                    >
                      Actual {actualValue}
                    </text>
                  </g>
                );
              })()}

              {points.map((point, index) => {
                const chartWidth = WIDTH - PADDING.left - PADDING.right;
                const chartHeight = HEIGHT - PADDING.top - PADDING.bottom;
                const x = PADDING.left +
                  (points.length === 1 ? chartWidth / 2 : index / (points.length - 1) * chartWidth);
                const y = PADDING.top + chartHeight -
                  (Math.max(0, Number(point.remaining) || 0) / maxValue * chartHeight);

                return (
                  <circle
                    key={`${point.date}-${index}`}
                    cx={x}
                    cy={y}
                    r="4"
                    className="burndown-actual-point"
                  />
                );
              })}

              {points.length === 1 ? (
                <text
                  x={WIDTH / 2}
                  y={HEIGHT - 12}
                  textAnchor="middle"
                  className="burndown-axis-label"
                >
                  {formatDate(points[0]?.date)}
                </text>
              ) : (
                <>
                  <text
                    x={PADDING.left}
                    y={HEIGHT - 12}
                    className="burndown-axis-label"
                  >
                    {formatDate(points[0]?.date)}
                  </text>
                  <text
                    x={WIDTH - PADDING.right}
                    y={HEIGHT - 12}
                    textAnchor="end"
                    className="burndown-axis-label"
                  >
                    {formatDate(points[points.length - 1]?.date)}
                  </text>
                </>
              )}
            </svg>
          </div>

          {points.length === 1 && (
            <div
              className="burndown-single-day-note"
              role="status"
              style={{
                marginTop: "12px",
                padding: "10px 12px",
                borderRadius: "8px",
                background: "var(--surface-secondary, #f3f4f6)",
                color: "var(--text-secondary, #6b7280)",
                fontSize: "13px",
              }}
            >
              <strong>Trend lines are not available yet.</strong>
              {" "}They will appear automatically after the next tracking day.
              Your current values are shown as individual markers.
            </div>
          )}

          <div className="burndown-legend">
            <span><i className="legend-actual" /> Actual remaining</span>
            <span><i className="legend-ideal" /> Ideal remaining</span>
          </div>

          <div className="burndown-daily-summary">
            <span>
              Latest tracking day: <strong>{formatDate(latest?.date)}</strong>
            </span>
            <span>
              Issues completed: <strong>{completed}</strong>
            </span>
            <span>
              Issues remaining: <strong>{remaining}</strong>
            </span>
          </div>
        </>
      )}
    </section>
  );
}

export default SprintBurndown;




