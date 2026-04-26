import RewardsWasteChart from '../components/RewardsWasteChart';
import DropOffPoints from '../components/DropOffPoints';
import { rewardsVsWasteData, predictedData, dropOffPoints } from '../data/mockData';
import './Dashboard.css';

export default function Dashboard() {
  return (
    <div className="dashboard">
      {/* Ambient background glow */}
      <div className="dashboard__ambient" />

      {/* Chart Section */}
      <section className="dashboard__chart-section" id="chart-section">
        <RewardsWasteChart data={rewardsVsWasteData} predictedData={predictedData} />
      </section>

      {/* Drop-off Points */}
      <section className="dashboard__dropoff-section" id="dropoff-section">
        <DropOffPoints points={dropOffPoints} />
      </section>

      {/* Footer */}
      <footer className="dashboard__footer">
        <p>
          Namma EcoExchange © 2025 — Turning waste into rewards, one step at a time. 🌱
        </p>
      </footer>
    </div>
  );
}
