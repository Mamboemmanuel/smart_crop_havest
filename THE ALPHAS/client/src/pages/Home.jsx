import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, CloudSun, Store, Package, TrendingUp, Flame, Info } from 'lucide-react';
import './Home.css';

const Home = () => {
    const currentHour = new Date().getHours();
    const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div className="home-page container">
            <section className="welcome-section">
                <h1>{greeting}, Farmer!</h1>
                <p>Manage your crop farm with ease.</p>
            </section>

            <section className="dashboard-grid">
                <Link to="/advisory" className="feature-card advisory">
                    <div className="card-icon">
                        <Sprout size={40} />
                    </div>
                    <h3>Crop Advisory</h3>
                    <p>Get expert advice & pest alerts</p>
                </Link>

                <Link to="/weather" className="feature-card weather">
                    <div className="card-icon">
                        <CloudSun size={40} />
                    </div>
                    <h3>Weather Alerts</h3>
                    <p>Rain prediction & risk analysis</p>
                </Link>

                <Link to="/buy-produce" className="feature-card market" style={{ background: '#ecfdf5', borderColor: '#10b981' }}>
                    <div className="card-icon" style={{ color: '#10b981', background: '#d1fae5' }}>
                        <Store size={40} />
                    </div>
                    <h3>Buy Fresh Produce</h3>
                    <p>Purchase directly from farmers</p>
                </Link>

                <Link to="/sell-produce" className="feature-card sell">
                    <div className="card-icon">
                        <TrendingUp size={40} />
                    </div>
                    <h3>Sell Your Harvest</h3>
                    <p>List your crops for buyers</p>
                </Link>

                <Link to="/agri-inputs" className="feature-card inputs" style={{ background: '#e0f2fe', borderColor: '#0ea5e9' }}>
                    <div className="card-icon" style={{ color: '#0ea5e9', background: '#bae6fd' }}>
                        <Package size={40} />
                    </div>
                    <h3>Agri-Inputs Shop</h3>
                    <p>Buy seeds, medicine & fertilizers</p>
                </Link>

                <Link to="/prices" className="feature-card prices">
                    <div className="card-icon">
                        <TrendingUp size={40} />
                    </div>
                    <h3>Market Prices</h3>
                    <p>Market Price: UGX 4,500/kg <span className="trend-up">▲</span></p>
                </Link>

                <Link to="/storage" className="feature-card storage">
                    <div className="card-icon">
                        <Package size={40} />
                    </div>
                    <h3>Storage Tips</h3>
                    <p>Post-harvest guidance</p>
                </Link>

                <Link to="/preservation" className="feature-card preservation">
                    <div className="card-icon">
                        <Flame size={40} />
                    </div>
                    <h3>Preservation</h3>
                    <p>Preservation techniques for your harvest</p>
                </Link>

                <Link to="/about" className="feature-card about">
                    <div className="card-icon">
                        <Info size={40} />
                    </div>
                    <h3>About Us</h3>
                    <p>Mission & Vision of AGRO INTELLIGENCE HUB</p>
                </Link>
            </section>
        </div>
    );
};

export default Home;
