import express, { NextFunction, Request, Response } from 'express';

type ApiErrorResponse = {
  error: {
    message: string;
    code?: string;
  };
};

const app = express();
const PORT = Number(process.env.PORT ?? 4002);
const FRONT_ORIGIN = process.env.FRONT_ORIGIN;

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

app.post('/api/login', (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: { message: 'email and password are required', code: 'INVALID_INPUT' } });
    return;
  }

  if (!email || !password) {
    res.status(400).json({ error: { message: 'email and password must not be empty', code: 'INVALID_INPUT' } });
    return;
  }

  // TODO: replace with real credential verification
  res.json({ ok: true, message: 'login successful' });
});

// Basic error handler (keeps API errors consistent).
app.use((err: unknown, _req: Request, res: Response<ApiErrorResponse>, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : 'Unexpected error';
  res.status(500).json({ error: { message, code: 'INTERNAL_ERROR' } });
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});

