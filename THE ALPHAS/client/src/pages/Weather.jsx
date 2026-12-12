import React, { useEffect, useState } from 'react';
import { CloudSun, Droplets, Thermometer, AlertTriangle, ShieldCheck } from 'lucide-react';
import './Weather.css';

const Weather = () => {
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchWeather();
    }, []);

    const fetchWeather = async () => {
        try {
            // Fetching from our local backend which proxies Open-Meteo
            const response = await fetch('/api/weather');
            if (!response.ok) throw new Error('Failed to fetch weather');
            const data = await response.json();
            setWeatherData(data);
        } catch (err) {
            console.error(err);
            setError('Could not load weather data.');
        } finally {
            setLoading(false);
        }
    };

    const getWeatherIcon = (code) => {
        // Simplified mapping for Open-Meteo codes
        if (code <= 3) return <CloudSun size={48} color="var(--accent)" />;
        if (code >= 51 && code <= 67) return <Droplets size={48} color="#42a5f5" />;
        return <CloudSun size={48} color="var(--text-secondary)" />;
    };

    if (loading) return <div className="weather-page container loading">Loading Weather Analysis...</div>;
    if (error) return <div className="weather-page container error">{error}</div>;

    return (
        <div className="weather-page container">
            {weatherData && (
                <>
                    <header className="weather-header">
                        <h2>Farm Weather & Risk Analysis</h2>
                        <p>Location: Nairobi Region (Detected)</p>
                    </header>

                    {/* Risk Alerts Section */}
                    <section className="risk-section">
                        {weatherData.risks.length > 0 ? (
                            weatherData.risks.map((risk, index) => (
                                <div key={index} className={`risk-card ${risk.severity.toLowerCase()}`}>
                                    <div className="risk-icon">
                                        <AlertTriangle size={32} />
                                    </div>
                                    <div className="risk-content">
                                        <h3>{risk.type} Alert ({risk.severity})</h3>
                                        <p>{risk.message}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="risk-card safe">
                                <div className="risk-icon">
                                    <ShieldCheck size={32} />
                                </div>
                                <div className="risk-content">
                                    <h3>No Immediate Risks</h3>
                                    <p>Conditions are favorable for tomatoes currently.</p>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Current Weather Card */}
                    <section className="current-weather">
                        <div className="main-metric">
                            {getWeatherIcon(weatherData.current.weatherCode)}
                            <div className="temp-display">
                                <span className="temp-value">{weatherData.current.temperature}</span>
                                <span className="temp-unit">{weatherData.current.units.temp}</span>
                            </div>
                        </div>

                        <div className="metrics-grid">
                            <div className="metric-item">
                                <Droplets size={24} color="#42a5f5" />
                                <div>
                                    <span className="label">Humidity</span>
                                    <span className="value">{weatherData.current.humidity}{weatherData.current.units.humidity}</span>
                                </div>
                            </div>
                            <div className="metric-item">
                                <Thermometer size={24} color="#ef5350" />
                                <div>
                                    <span className="label">Condition</span>
                                    <span className="value">Partly Cloudy</span>
                                    {/* Mapping code to text is complex, simplifying for MVP */}
                                </div>
                            </div>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
};

export default Weather;
