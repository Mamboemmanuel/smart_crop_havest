import React from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Empowering the <span className="highlight">Modern Farmer</span></h1>
          <p className="hero-subtitle">
            Your all-in-one platform for agricultural success. Access real-time weather, AI advisory, market prices, and a dedicated marketplace to grow your farming business.
          </p>
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary btn-large cta-btn">
              Get Started Now
            </Link>
            <a href="#features" className="btn btn-outline btn-large">
              Explore Features
            </a>
          </div>
        </div>
        <div className="hero-image-container">
          <div className="hero-glass-card">
            <h3>AI Crop Advisory</h3>
            <p>"Based on current soil moisture, consider irrigating the wheat fields tomorrow morning."</p>
            <div className="glass-indicator"></div>
          </div>
          <div className="hero-glass-card secondary">
            <h3>Live Market Prices</h3>
            <p>Tomatoes: +5% today</p>
            <div className="glass-indicator green"></div>
          </div>
        </div>
      </div>

      <section id="features" className="features-section container">
        <h2 className="section-title">Everything You Need to Succeed</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI Advisory</h3>
            <p>Get personalized farming advice powered by advanced AI based on real-time conditions.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛒</div>
            <h3>Marketplace</h3>
            <p>Buy seeds, fertilizers, and equipment, or sell your produce directly to consumers.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌦️</div>
            <h3>Weather Forecasts</h3>
            <p>Accurate, hyper-local weather predictions to help you plan your farming activities.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Price Tracking</h3>
            <p>Stay informed on the latest market prices for crops and agricultural inputs.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-container">
          <h2>Ready to Transform Your Farm?</h2>
          <p>Join thousands of farmers already benefiting from our platform.</p>
          <Link to="/login" className="btn btn-primary btn-large pulse-btn">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
