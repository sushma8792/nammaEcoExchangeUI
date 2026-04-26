import { NavLink, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const location = useLocation();
  const isDepositEnhanced = location.pathname.startsWith('/deposit-enhanced');
  const dropOffName = 'Indiranagar Green Point';
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <NavLink to="/" className="navbar__logo" id="nav-logo">
          <span className="navbar__logo-icon">🌿</span>
          <span className="navbar__logo-text">Namma EcoExchange</span>
        </NavLink>

        {/* Optional navigation links can be added here */}
        {/* <nav className="navbar__links"> ... </nav> */}

        {isDepositEnhanced ? (
          <span className="navbar__drop-off" id="nav-drop-off">
            {dropOffName}
          </span>
        ) : (
          <NavLink to="/profile/1" className="navbar__avatar" id="nav-avatar">
            <span>AS</span>
          </NavLink>
        )}
      </div>
    </header>
  );
}
