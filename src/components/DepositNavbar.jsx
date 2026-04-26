import { NavLink } from 'react-router-dom';
import './Navbar.css';

export default function DepositNavbar() {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <NavLink to="/" className="navbar__logo" id="nav-logo">
          <span className="navbar__logo-icon">🌿</span>
          <span className="navbar__logo-text">Namma EcoExchange</span>
        </NavLink>
        <span className="navbar__avatar" id="nav-deposit-point">
          Drop-off: Indiranagar Green Point
        </span>
      </div>
    </header>
  );
}
