import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Sprout, CloudSun, Store, TrendingUp, Archive, Info, AlertTriangle } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <footer className="footer">
            <div className="container footer-content">
                <p className="copyright desktop-only">© 2026 AGRO INTELLIGENCE HUB</p>

                <nav className="mobile-nav">
                    <Link to="/" className={`nav-item ${isActive('/')}`}>
                        <Home size={24} />
                        <span>Home</span>
                    </Link>
                    <Link to="/advisory" className={`nav-item ${isActive('/advisory')}`}>
                        <Sprout size={24} />
                        <span>Advisory</span>
                    </Link>
                    <Link to="/weather" className={`nav-item ${isActive('/weather')}`}>
                        <CloudSun size={24} />
                        <span>Weather</span>
                    </Link>
                    <Link to="/marketplace" className={`nav-item ${isActive('/marketplace')}`}>
                        <Store size={24} />
                        <span>Market</span>
                    </Link>
                    <Link to="/prices" className={`nav-item ${isActive('/prices')}`}>
                        <TrendingUp size={24} />
                        <span>Prices</span>
                    </Link>
                    <Link to="/storage" className={`nav-item ${isActive('/storage')}`}>
                        <Archive size={24} />
                        <span>Storage</span>
                    </Link>
                    <Link to="/about" className={`nav-item ${isActive('/about')}`}>
                        <Info size={24} />
                        <span>About</span>
                    </Link>
                    <Link to="/report" className={`nav-item ${isActive('/report')}`}>
                        <AlertTriangle size={24} />
                        <span>Report</span>
                    </Link>
                </nav>
            </div>
        </footer>
    );
};

export default Footer;
