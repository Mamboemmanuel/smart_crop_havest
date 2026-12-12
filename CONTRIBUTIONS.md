# Contributing

## Development setup

```bash
npm install
npm run install:app
cp "THE ALPHAS/server/.env.example" "THE ALPHAS/server/.env"
npm run dev:server
npm run dev:client
```

Keep the server and client in separate terminals. The frontend uses port `5173`; the API uses port `5000`.

## Conventions

- Frontend components live in `THE ALPHAS/client/src`.
- Route-level screens live in `src/pages`; reusable UI lives in `src/components`.
- Express route wiring is in `THE ALPHAS/server/index.js`.
- API behavior belongs in `THE ALPHAS/server/controllers`.
- Add unit tests for pure logic and controller validation.
- Add Playwright tests for user-visible workflows.
- Never commit real secrets, `.env` files, passwords, or personal data.

## Workflow

1. Create a focused branch from `main`.
2. Keep changes limited to one feature or fix.
3. Update relevant documentation and environment examples.
4. Run the smallest relevant test suite.
5. Run the frontend build before opening a pull request.
6. Describe behavior changes and testing performed.

## Testing

```bash
npm test
npm run build
npm run test:e2e
npm run test:all
```

Unit tests use Node's built-in test runner and make no external API calls. Browser tests use Playwright and start the client and API automatically.

Install Chromium once on a development machine:

```bash
npx playwright install chromium
```

## Pull request checklist

- [ ] The change is scoped and documented.
- [ ] Environment variables use safe example values.
- [ ] Unit tests cover new logic or edge cases.
- [ ] E2E tests cover changed user workflows.
- [ ] `npm run build` passes.
- [ ] No `.env`, API key, password, or personal data is committed.
- [ ] Existing public and protected routes remain consistent.
