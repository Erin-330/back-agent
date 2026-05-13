import express, { NextFunction, Request, Response } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';

type ApiErrorResponse = {
  error: {
    message: string;
    code?: string;
  };
};

type LoginRequestBody = {
  username?: unknown;
  password?: unknown;
};

const app = express();
const PORT = Number(process.env.PORT ?? 4002);
const FRONT_ORIGIN = process.env.FRONT_ORIGIN;
const AUTH_SECRET = process.env.AUTH_SECRET ?? 'dev-only-insecure-secret';
const TOKEN_TTL_SECONDS = Number(process.env.AUTH_TOKEN_TTL ?? 60 * 60);

const USERS: ReadonlyArray<{ username: string; password: string }> = [
  {
    username: process.env.DEV_USERNAME ?? 'admin',
    password: process.env.DEV_PASSWORD ?? 'password'
  }
];

function signToken(payload: { sub: string; exp: number }): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  const allowOrigin =
    FRONT_ORIGIN && origin && origin === FRONT_ORIGIN ? origin : undefined;

  if (allowOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else if (!FRONT_ORIGIN) {
    // Dev-friendly default: allow any origin if not configured.
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET,POST,PUT,PATCH,DELETE,OPTIONS'
  );
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Request-Id'
  );

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  next();
});

app.get('/api/status', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    agent: 'back-agent',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/echo', (req: Request, res: Response) => {
  res.json({ ok: true, received: req.body ?? null });
});

app.post('/api/login', (req: Request<unknown, unknown, LoginRequestBody>, res: Response) => {
  const { username, password } = req.body ?? {};

  if (typeof username !== 'string' || typeof password !== 'string') {
    res.status(400).json({
      error: { message: 'username and password are required', code: 'INVALID_REQUEST' }
    });
    return;
  }

  const user = USERS.find((u) => safeEqual(u.username, username));
  if (!user || !safeEqual(user.password, password)) {
    res.status(401).json({
      error: { message: 'Invalid credentials', code: 'INVALID_CREDENTIALS' }
    });
    return;
  }

  const expiresAt = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const token = signToken({ sub: user.username, exp: expiresAt });

  res.json({
    ok: true,
    token,
    expiresAt,
    user: { username: user.username }
  });
});

// Basic error handler (keeps API errors consistent).
app.use((err: unknown, _req: Request, res: Response<ApiErrorResponse>, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : 'Unexpected error';
  res.status(500).json({ error: { message, code: 'INTERNAL_ERROR' } });
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});

