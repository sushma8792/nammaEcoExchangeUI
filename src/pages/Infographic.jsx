import './Infographic.css';
const infographicImg = "https://via.placeholder.com/800x400?text=Infographic";

export default function Infographic() {
  return (
    <div className="infographic-page glass">
      <h1 className="infographic-title">Our Mission & Solution</h1>
      <img src={infographicImg} alt="Namma EcoExchange Infographic" className="infographic-image" />
      <section className="infographic-section">
        <h2>Problem Statement</h2>
        <p>Urban waste is growing rapidly, creating environmental hazards and overwhelming municipal services.</p>
      </section>
      <section className="infographic-section">
        <h2>How We Solve It</h2>
        <p>Namma EcoExchange empowers households and businesses to contribute waste, earn reward points, and support biogas plant operations through a seamless digital platform.</p>
      </section>
      <section className="infographic-section">
        <h2>Benefits</h2>
        <ul>
          <li>Reduced landfill waste</li>
          <li>Renewable energy generation</li>
          <li>Community incentives and loyalty rewards</li>
        </ul>
      </section>
    </div>
  );
}
