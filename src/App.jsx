import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import DepositNavbar from './components/DepositNavbar';
import Dashboard from './pages/Dashboard';
import Deposit from './pages/Deposit';
import DepositEnhanced from './pages/DepositEnhanced';
import Profile from './pages/Profile';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/deposit" element={<Deposit />} />
        <Route path="/deposit-enhanced" element={<DepositEnhanced />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/profile/:userId" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}
