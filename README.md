# Smart Crop Harvest

Smart Crop Harvest, branded in the interface as **AGRO INTELLIGENCE HUB**, is a full-stack agricultural assistant for East African farmers. It combines a React marketplace dashboard with weather risk analysis and Gemini-powered crop advisory.

## Features

- Local demo registration and login
- Role-aware user and administrator navigation
- AI crop advisory chat
- Open-Meteo weather data with blight, heat, and cold risk rules
- Produce marketplace and agricultural input views
- Market price, storage, preservation, and reporting pages
- Responsive React interface

## Technology

| Area | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Recharts, Lucide |
| Backend | Node.js, Express 5 |
| AI | Google Gemini API |
| Weather | Open-Meteo API |
| Testing | Node.js test runner, Playwright |

## Repository layout

```text
THE ALPHAS/
├── client/       React frontend
└── server/       Express API
tests/
├── unit/         Server logic tests
└── e2e/          Browser tests
README.md
DEPLOYMENT.md
CONTRIBUTIONS.md
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- A Google Gemini API key for live advisory responses
- Internet access for Open-Meteo and Gemini

## Local setup

From the repository root:

```bash
npm install
npm run install:app
cp "THE ALPHAS/server/.env.example" "THE ALPHAS/server/.env"
```

Set `GEMINI_API_KEY` in `THE ALPHAS/server/.env`. `PORT` defaults to `5000`.

Start both services in separate terminals:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open `http://localhost:5173`. The API health endpoint is `http://localhost:5000/`.

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API health check |
| `GET` | `/api/weather?lat=-1.2921&lon=36.8219` | Current weather, forecast, and crop risks |
| `POST` | `/api/advisory/chat` | Gemini agricultural advice |

Example:

```bash
curl -X POST http://localhost:5000/api/advisory/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"How can I reduce tomato leaf blight?"}'
```

## Testing

```bash
npm test                 # unit tests
npm run test:e2e         # Playwright browser tests
npm run test:all         # unit and e2e
npm run build            # production frontend build
```

For a first-time browser setup:

```bash
npx playwright install chromium
```

## Security and data

Never commit real API keys or `.env` files. Authentication is currently a browser-local demo, not a production identity service. Production use requires server-side authentication, password hashing, a database, authorization, CSRF/XSS protections, rate limiting, and secrets management.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions and [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the development workflow.
