import { useState } from "react";
import "./Deposit.css";

export default function Deposit() {
  const [image, setImage] = useState(null);
  const [weight, setWeight] = useState("");
  const [userId, setUserId] = useState("");
  const [plantId, setPlantId] = useState("");
  const [rewardPoints, setRewardPoints] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !weight || !userId || !plantId) {
      setError("All fields are required.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("weight", weight);
      formData.append("userId", userId);
      formData.append("plantId", plantId);

      const response = await fetch("http://localhost:4040/s/generate-reward-points", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setRewardPoints(data.rewardPoints ?? data.points ?? "");
      } else {
        setError(data.message || "Failed to generate reward points");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="deposit-page">
      <p className="deposit-dropoff">Drop-off point: Indiranagar green point</p>
      <div className="deposit-card glass">
        <h2 className="deposit-title">Deposit Waste</h2>

        <form className="deposit-form" onSubmit={handleSubmit}>
          <label className="deposit-label">
            Waste Image
            <input
              type="file"
              accept="image/*"
              className="deposit-input"
              onChange={(e) => setImage(e.target.files[0])}
            />
          </label>
          <label className="deposit-label">
            Weight (kg)
            <input
              type="number"
              min="0"
              step="0.01"
              className="deposit-input"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </label>
          <label className="deposit-label">
            User ID
            <input
              type="text"
              className="deposit-input"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </label>
          <label className="deposit-label">
            Biogas Plant ID
            <input
              type="text"
              className="deposit-input"
              value={plantId}
              onChange={(e) => setPlantId(e.target.value)}
            />
          </label>
          {error && <p className="deposit-error">{error}</p>}
          <button type="submit" className="deposit-button" disabled={loading}>
            {loading ? "Processing..." : "Submit"}
          </button>
        </form>
        {rewardPoints !== null && (
          <div className="reward-display">
            <p className="reward-text">Reward Points Earned:</p>
            <p className="reward-value">{rewardPoints}</p>
          </div>
        )}
      </div>
    </div>
  );
}
