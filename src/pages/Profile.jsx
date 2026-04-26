import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { userProfile, transactionHistory } from '../data/mockData';
import './Profile.css';

function TransactionRow({ txn }) {
  const isRedemption = txn.type === 'redemption';

  return (
    <tr className="txn-row" id={`txn-${txn.id}`}>
      <td className="txn-row__cell txn-row__cell--location">{txn.date}</td>
      <td className="txn-row__cell txn-row__cell--location">{txn.location}</td>
      <td className="txn-row__cell txn-row__cell--weight">
        {isRedemption ? `${txn.gasWeight} kg` : `${txn.weight} kg`}
      </td>
      <td
        className={`txn-row__cell txn-row__cell--rewards ${isRedemption ? 'txn-row__cell--negative' : 'txn-row__cell--positive'
          }`}
      >
        {isRedemption ? `${txn.rewards}` : `+${txn.rewards}`} pts
      </td>
      <td className="txn-row__cell">
        <span
          className={`txn-row__status txn-row__status--${txn.status}`}
        >
          {txn.status}
        </span>
      </td>
    </tr>
  );
}

export default function Profile() {
  const { userId } = useParams();
  const [filter, setFilter] = useState('all');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const id = userId || '1';
        const response = await fetch(`http://localhost:8000/api/v1/users/${id}`);
        if (!response.ok) throw new Error('Failed to fetch user');
        const data = await response.json();
        // Map API response to profile shape expected by UI
        const mappedProfile = {
          ...userProfile,
          name: data.name,
          email: data.email,
          avatar: userProfile.avatar,
          tier: userProfile.tier,
          joinedDate: new Date(data.created_at).toLocaleDateString(),
          rank: userProfile.rank,
          biogas_plant: data.biogas_plant,
          rewards: data.rewards,
          loyalty_score: data.loyalty_score,
        };
        setProfile(mappedProfile);
      } catch (err) {
        // Fallback to mock profile on error
        setProfile(userProfile);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId]);

  const filteredTransactions =
    filter === 'all'
      ? transactionHistory
      : transactionHistory.filter((txn) => txn.type === filter);
  const filters = [
    { key: 'all', label: 'All' },
    { key: 'drop-off', label: 'Drop-offs' },
    { key: 'redemption', label: 'Redemptions' },
  ];

  return (
    <div className="profile-page">
      <div className="profile-page__ambient" />

      {/* Profile Header Card */}
      <section className="profile-header" id="profile-header">
        <div className="profile-header__avatar-wrapper">
          <div className="profile-header__avatar">
            <span>{profile?.avatar}</span>
          </div>
          <p className="profile-header__rewards">Rewards: {profile?.rewards}🌿</p>
        </div>
        <div className="profile-header__info">
          <h1 className="profile-header__name">{profile?.name}</h1>
          <p className="profile-header__email">{profile?.email}</p>
          <div className="profile-header__meta">
            <span className="profile-header__meta-item">
              📅 Joined {profile?.joinedDate}
            </span>
            <span className="profile-header__meta-item">
              🏅 Rank #{profile?.rank}
            </span>
          </div>
          <span className="profile-header__meta-item profile-header__address">
            {`${profile?.address.line1}, ${profile?.address.area}, ${profile?.address.city}, ${profile?.address.state} ${profile?.address.pincode}`}
          </span>
          <div className="profile-header__badges">
            {profile?.badges.map((badge) => (
              <span className="profile-header__badge" key={badge}>
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>
      {/* Transaction History */}
      <section className="profile-section" id="transaction-history-section">
        <div className="profile-section__header">
          <h2 className="profile-section__title">📋 Transaction History</h2>
          <div className="profile-section__filters">
            {filters.map((f) => (
              <button
                key={f.key}
                className={`profile-section__filter-btn ${filter === f.key
                  ? 'profile-section__filter-btn--active'
                  : ''
                  }`}
                onClick={() => setFilter(f.key)}
                id={`filter-${f.key}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="txn-table-wrapper">
          <table className="txn-table" id="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Location</th>
                <th>Weight</th>
                <th>Points</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((txn) => (
                <TransactionRow key={txn.id} txn={txn} />
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="txn-empty">
            <p>No transactions found for this filter.</p>
          </div>
        )}
      </section>
    </div>
  );
}
