import React from 'react';
import './DropOffPoints.css';
import { userProfile, dropOffPoints } from '../data/mockData';

const categoryEmoji = {
  Plastic: '🧴',
  Paper: '📄',
  Glass: '🪟',
  Metal: '🔩',
  Organic: '🍂',
  'E-waste': '🔌',
};

// Haversine formula to calculate distance (km) between two lat/lng points
function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function DropOffPoints({ points = dropOffPoints }) {
  const userLat = userProfile.address.lat;
  const userLng = userProfile.address.lng;

  return (
    <div className="dropoff" id="dropoff-section">
      <div className="dropoff__header">
        <h2 className="dropoff__title">📍 Nearest Drop-off Points</h2>
        <p className="dropoff__subtitle">Find the closest recycling hubs near you</p>
      </div>

      <div className="dropoff__grid">
        {points.map((point) => {
          const distanceKm = haversine(userLat, userLng, point.lat, point.lng).toFixed(1);
          return (
            <div className="dropoff__card" key={point.id} id={`dropoff-${point.id}`}>
              <div className="dropoff__card-top">
                <div className="dropoff__card-info">
                  <h3 className="dropoff__card-name">{point.name}</h3>
                  <p className="dropoff__card-address">{point.address}</p>
                </div>
                <div className="dropoff__card-distance">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${point.lat},${point.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dropoff__card-distance-link"
                  >
                    {distanceKm} km
                  </a>
                </div>
              </div>

              <div className="dropoff__card-tags">
                {point.accepts.map((cat) => (
                  <span className="dropoff__card-tag" key={cat}>
                    {categoryEmoji[cat] || '📦'} {cat}
                  </span>
                ))}
              </div>

              <div className="dropoff__card-bottom">
                <span className="dropoff__card-hours">🕐 {point.hours}</span>
                <span className="dropoff__card-rating">⭐ {point.rating}</span>
                <span
                  className={`dropoff__card-status ${
                    point.isOpen ? 'dropoff__card-status--open' : 'dropoff__card-status--closed'
                  }`}
                >
                  {point.isOpen ? 'Open Now' : 'Closed'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
