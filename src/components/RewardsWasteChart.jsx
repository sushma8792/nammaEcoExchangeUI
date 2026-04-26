import { useState, useMemo } from 'react';
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from 'recharts';
import './RewardsWasteChart.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  const actual = payload.find((p) => p.dataKey === 'rewardPerKg');
  const predicted = payload.find((p) => p.dataKey === 'predictedPerKg');

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{label} 2025</p>
      <div className="chart-tooltip__items">
        {actual && actual.value != null && (
          <div className="chart-tooltip__item">
            <span className="chart-tooltip__dot" style={{ background: '#4ade80' }} />
            <span className="chart-tooltip__name">Actual:</span>
            <span className="chart-tooltip__value" style={{ color: '#4ade80' }}>
              {actual.value} pts/kg
            </span>
          </div>
        )}
        {predicted && predicted.value != null && (
          <div className="chart-tooltip__item">
            <span className="chart-tooltip__dot" style={{ background: '#fbbf24' }} />
            <span className="chart-tooltip__name">Predicted:</span>
            <span className="chart-tooltip__value" style={{ color: '#fbbf24' }}>
              {predicted.value} pts/kg
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function RewardsWasteChart({ data, predictedData }) {
  const [showPrediction, setShowPrediction] = useState(false);

  // Build the merged dataset for the prediction view:
  // Last 4 weeks of actual + 1 week of predicted (~5 weeks total)
  const mergedData = useMemo(() => {
    // Take last 28 days of actual data
    const recentActual = data.slice(-28).map((d) => ({
      day: d.day,
      rewardPerKg: d.rewardPerKg,
      predictedPerKg: null,
    }));

    // The overlap point (last actual day = first predicted day)
    // Update the last actual point to also have the predicted value
    const lastActual = recentActual[recentActual.length - 1];

    // Add predicted days (skip the first one since it's the overlap)
    const futureDays = predictedData.slice(1).map((d) => ({
      day: d.day,
      rewardPerKg: null,
      predictedPerKg: d.rewardPerKg,
    }));

    // Set the overlap point
    lastActual.predictedPerKg = lastActual.rewardPerKg;

    return [...recentActual, ...futureDays];
  }, [data, predictedData]);

  const activeData = showPrediction ? mergedData : data;

  return (
    <div className="chart-card" id="rewards-waste-chart">
      <div className="chart-card__header">
        <div className="chart-card__title-group">
          <h2 className="chart-card__title">
            🍂 Organic Waste — Reward Value Over Time
          </h2>
          <p className="chart-card__subtitle">
            {showPrediction
              ? '4 weeks actual + 1 week predicted — 5 weeks overview'
              : 'How much reward 1 kg of organic waste is worth — daily'}
          </p>
        </div>
        <div className="chart-card__header-right">
          {showPrediction && (
            <div className="chart-card__legend-inline">
              <span className="chart-card__legend-item">
                <span className="chart-card__legend-line chart-card__legend-line--actual" />
                Actual
              </span>
              <span className="chart-card__legend-item">
                <span className="chart-card__legend-line chart-card__legend-line--predicted" />
                Predicted
              </span>
            </div>
          )}
        </div>
      </div>

      <div className={`chart-card__body-wrapper ${showPrediction ? 'chart-card__body-wrapper--prediction' : ''}`}>
        {/* Back button */}
        {showPrediction && (
          <button
            className="chart-card__nav-btn chart-card__nav-btn--left"
            onClick={() => setShowPrediction(false)}
            id="chart-nav-back"
            title="Back to actual data"
          >
            ←
          </button>
        )}

        <div className="chart-card__body">
          <ResponsiveContainer width="100%" height={380}>
            <ComposedChart
              data={activeData}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <defs>
                <linearGradient id="rewardGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ade80" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#4ade80" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="predictedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(74, 222, 128, 0.06)"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#5a7a68', fontSize: 11, fontWeight: 500 }}
                dy={10}
                interval={showPrediction ? 4 : 4}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#5a7a68', fontSize: 12 }}
                tickFormatter={(v) => `${v} pts`}
                width={60}
                domain={['dataMin - 0.5', 'dataMax + 0.5']}
              />

              <Tooltip content={<CustomTooltip />} cursor={false} />

              {/* Actual data area + line */}
              <Area
                type="monotone"
                dataKey="rewardPerKg"
                fill="url(#rewardGradient)"
                stroke="none"
                connectNulls={false}
              />

              <Line
                type="monotone"
                dataKey="rewardPerKg"
                name="Actual"
                stroke="#4ade80"
                strokeWidth={3}
                connectNulls={false}
                animationDuration={600}
                dot={{
                  r: showPrediction ? 3 : 5,
                  fill: '#0a0f0d',
                  stroke: '#4ade80',
                  strokeWidth: 2.5,
                }}
                activeDot={{
                  r: 7,
                  fill: '#4ade80',
                  stroke: '#0a0f0d',
                  strokeWidth: 3,
                  filter: 'url(#glow)',
                }}
                filter="url(#glow)"
              />

              {/* Predicted data area + line (only rendered when showing prediction) */}
              {showPrediction && (
                <>
                  <Area
                    type="monotone"
                    dataKey="predictedPerKg"
                    fill="url(#predictedGradient)"
                    stroke="none"
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="predictedPerKg"
                    name="Predicted"
                    stroke="#fbbf24"
                    strokeWidth={3}
                    strokeDasharray="8 4"
                    connectNulls={false}
                    animationDuration={1000}
                    animationBegin={300}
                    dot={{
                      r: 4,
                      fill: '#0a0f0d',
                      stroke: '#fbbf24',
                      strokeWidth: 2.5,
                    }}
                    activeDot={{
                      r: 7,
                      fill: '#fbbf24',
                      stroke: '#0a0f0d',
                      strokeWidth: 3,
                      filter: 'url(#glow)',
                    }}
                    filter="url(#glow)"
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Forward button */}
        {!showPrediction && (
          <button
            className="chart-card__nav-btn chart-card__nav-btn--right"
            onClick={() => setShowPrediction(true)}
            id="chart-nav-forward"
            title="View predicted next week"
          >
            →
          </button>
        )}
      </div>
    </div>
  );
}
