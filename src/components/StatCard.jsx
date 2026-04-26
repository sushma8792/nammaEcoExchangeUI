import './StatCard.css';

export default function StatCard({ icon, label, value, unit, change, trend }) {
  return (
    <div className="stat-card" id={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__content">
        <span className="stat-card__label">{label}</span>
        <div className="stat-card__value-row">
          <span className="stat-card__value">{value}</span>
          <span className="stat-card__unit">{unit}</span>
        </div>
        <span className={`stat-card__change stat-card__change--${trend}`}>
          {trend === 'up' ? '↑' : '↓'} {change}
        </span>
      </div>
      <div className="stat-card__glow" />
    </div>
  );
}
