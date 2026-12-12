```markdown
# Deployment

## Requirements

- Node.js 20 or newer
- npm
- HTTPS-capable hosting
- Gemini API key
- Optional database for replacing browser-local demo data

## Frontend

Build the Vite application:

```bash
npm run build
```

Deploy `THE ALPHAS/client/dist/` to a static host. Configure the host to rewrite unknown routes to `index.html` so React Router routes such as `/dashboard`, `/weather`, and `/login` work on refresh.

For separate frontend and backend origins, set the frontend API origin explicitly and allow only the production frontend origin in backend CORS configuration. The existing Vite proxy is for local development only.

## Backend

Install production dependencies and start Express:

```bash
cd "THE ALPHAS/server"
npm ci --omit=dev
GEMINI_API_KEY="<secret>" PORT=5000 npm start
```

| Variable | Required | Description |
|---|---:|---|
| `GEMINI_API_KEY` | For AI chat | Google Gemini API key |
| `PORT` | No | Listening port; defaults to `5000` |

Store secrets in the host secret manager, never in source control or shell history.

The liveness endpoint is `GET /`; it returns `Smart Crop Farmer Platform API is running`.

## Reverse proxy

Forward `/api/*` to the Node process. Example Nginx configuration:

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:5000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## Container checklist

1. Build and serve the frontend separately or use a multi-stage image.
2. Start Express on the configured `PORT`.
3. Inject `GEMINI_API_KEY` at runtime.
4. Add `/` to liveness probes.
5. Terminate HTTPS externally.
6. Configure logs and upstream dependency monitoring.

## Production checklist

- [ ] Set a real Gemini API key.
- [ ] Restrict CORS to production origins.
- [ ] Configure HTTPS and HSTS.
- [ ] Replace browser-local authentication with server-side authentication.
- [ ] Add password hashing and persistent user/market data storage.
- [ ] Add rate limits to advisory and weather endpoints.
- [ ] Run frontend build and test suites before release.
- [ ] Monitor Open-Meteo and Gemini availability.
- [ ] Configure backups and restore procedures.
```
