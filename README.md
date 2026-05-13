## back-agent

TypeScript + Express REST API scaffold for `front-agent` to call.

### Run

```bash
npm install
npm run dev
```

Default port is `4002` (override with `PORT`).

### CORS (for browser-based calls from front)

- **Dev default**: if `FRONT_ORIGIN` is not set, `Access-Control-Allow-Origin: *`
- **Recommended**: set `FRONT_ORIGIN` to your front app origin (e.g. `http://localhost:4001`)

### Endpoints

- `GET /api/status`
- `GET /api/health`
- `POST /api/echo`
- `POST /api/login` — body `{ "username": string, "password": string }`. Dev defaults: `admin` / `password` (override via `DEV_USERNAME` / `DEV_PASSWORD`). Set `AUTH_SECRET` in non-dev environments.

