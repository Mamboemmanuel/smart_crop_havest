const axios = require('axios');

const analyzeRisk = (currentWeather) => {
    const { temperature, humidity } = currentWeather;
    const risks = [];

    // Tomato Risk Logic
    // Late Blight: High humidity (>85%) and moderate temps (15-25°C)
    if (humidity > 80 && temperature >= 15 && temperature <= 25) {
        risks.push({
            type: 'Late Blight',
            severity: 'HIGH',
            message: 'High humidity and warm temperatures detected. Fungal growth risk is high. Apply preventative fungicide.'
        });
    }

    // Heat Stress: Temps > 30°C
    if (temperature > 30) {
        risks.push({
            type: 'Heat Stress',
            severity: 'MEDIUM',
            message: 'High temperatures detected. Ensure adequate irrigation to prevent blossom drop.'
        });
    }

    // Cold Stress: Temps < 10°C
    if (temperature < 10) {
        risks.push({
            type: 'Frost/Cold',
            severity: 'MEDIUM',
            message: 'Low temperatures detected. Protect young seedlings.'
        });
    }

    return risks;
};

const getWeather = async (req, res) => {
    try {
        // Default to a central farming location if not provided (e.g., Nairobi/Central Kenya approximate)
        const lat = req.query.lat || -1.2921;
        const lon = req.query.lon || 36.8219;

        // Fetch from Open-Meteo
        const response = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`);

        const data = response.data;

        // Simplify current weather object
        const currentWeather = {
            temperature: data.current.temperature_2m,
            humidity: data.current.relative_humidity_2m,
            precipitation: data.current.precipitation,
            weatherCode: data.current.weather_code,
            units: {
                temp: data.current_units.temperature_2m,
                humidity: data.current_units.relative_humidity_2m
            }
        };

        // Run "AI" Risk Analysis
        const risks = analyzeRisk(currentWeather);

        res.json({
            location: { lat, lon },
            current: currentWeather,
            daily: data.daily,
            risks: risks
        });

    } catch (error) {
        console.error('Weather API Error:', error.message);
        if (error.response) {
            console.error('Open-Meteo Data:', error.response.data);
            console.error('Open-Meteo Status:', error.response.status);
        }
        res.status(500).json({
            message: 'Failed to fetch weather data',
            error: error.message,
            details: error.response ? error.response.data : null
        });
    }
};

module.exports = { getWeather };
