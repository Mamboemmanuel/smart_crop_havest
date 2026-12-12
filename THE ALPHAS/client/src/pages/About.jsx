import React from 'react';
import { Target, Eye, Heart, Users, Globe, Mail, Phone, MapPin } from 'lucide-react';
import './About.css';

const About = () => {
    return (
        <div className="about-page container">
            <section className="about-hero">
                <h1>About AGRO INTELLIGENCE HUB</h1>
                <p>Empowering farmers with smart technology for a sustainable future.</p>
            </section>

            <section className="mission-section">
                <h2><Target size={28} /> Our Mission</h2>
                <p>
                    To revolutionize farming by providing data-driven insights,
                    market connections, and post-harvest solutions that increase profitability
                    and reduce waste for every farmer in Uganda.
                </p>
            </section>

            <section className="vision-section">
                <h2><Eye size={28} /> Our Vision</h2>
                <p>
                    A world where agriculture is efficient, sustainable, and profitable,
                    ensuring food security and economic growth for rural communities.
                </p>
            </section>

            <section className="values-section">
                <h2><Heart size={28} /> Core Values</h2>
                <div className="values-grid">
                    <div className="value-card">
                        <h3><Users size={24} /> Community</h3>
                        <p>We build with and for the farmers.</p>
                    </div>
                    <div className="value-card">
                        <h3><Globe size={24} /> Sustainability</h3>
                        <p>Promoting eco-friendly farming practices.</p>
                    </div>
                    <div className="value-card">
                        <h3><Target size={24} /> Innovation</h3>
                        <p>Leveraging AI to solve real-world problems.</p>
                    </div>
                </div>
            </section>

            <section className="contact-section">
                <h2>Contact Us</h2>
                <div className="contact-details">
                    <p><Mail size={20} style={{ marginRight: '10px', verticalAlign: 'middle' }} /> contact@agrointelligencehub.com</p>
                    <p><Phone size={20} style={{ marginRight: '10px', verticalAlign: 'middle' }} /> +256 700 123 456</p>
                    <p><MapPin size={20} style={{ marginRight: '10px', verticalAlign: 'middle' }} /> Kampala, Uganda</p>
                </div>
            </section>
        </div>
    );
};

export default About;
