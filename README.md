## back-agent

TypeScript + Express REST API scaffold for `front-agent` to call.

### Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript 5 (`ES2022` target, strict mode)
- **Framework**: Express 4
- **Dev server**: `ts-node-dev` (watch + respawn)

### Getting Started

```bash
npm install
npm run dev      # dev server with hot reload (port 4002)
npm run build    # compile TypeScript → dist/
npm start        # run compiled output
```

Default port is `4002` (override with `PORT` env var).

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4002` | Port the server listens on |
| `FRONT_ORIGIN` | _(unset)_ | Allowed CORS origin (e.g. `http://localhost:4001`). If unset, all origins are allowed (`*`). |

### CORS

- **Dev default**: `FRONT_ORIGIN` unset → `Access-Control-Allow-Origin: *`
- **Production**: set `FRONT_ORIGIN` to the exact front-end origin. Only that origin receives CORS headers; credentials (`Access-Control-Allow-Credentials: true`) are enabled and `Vary: Origin` is set.
- Preflight `OPTIONS` requests are handled automatically with a `204` response.

### Endpoints

#### `GET /api/status`

Returns server status with agent identity and current timestamp.

```json
{ "status": "ok", "agent": "back-agent", "timestamp": "2026-05-12T00:00:00.000Z" }
```

#### `GET /api/health`

Lightweight liveness check.

```json
{ "ok": true }
```

#### `POST /api/echo`

Echoes the JSON request body back in the response.

```json
// Request body
{ "hello": "world" }

// Response
{ "ok": true, "received": { "hello": "world" } }
```

### Error Handling

Unhandled errors are caught by a global Express error handler and returned as:

```json
{ "error": { "message": "...", "code": "INTERNAL_ERROR" } }
```
