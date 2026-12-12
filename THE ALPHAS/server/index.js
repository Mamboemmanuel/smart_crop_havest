const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const { getWeather } = require('./controllers/weatherController');
const { getChatResponse } = require('./controllers/advisoryController');

app.get('/', (req, res) => {
  res.send('Smart Crop Farmer Platform API is running');
});

// Weather Route
app.get('/api/weather', getWeather);

// AI Advisory Route
app.post('/api/advisory/chat', getChatResponse);


// Debug: Log exit reason
process.on('exit', (code) => {
  console.log(`Process exiting with code: ${code}`);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Keep-alive to prevent event loop drain (if that's the cause)
setInterval(() => {
  // Heartbeat
}, 5000);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
