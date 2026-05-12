import express, { NextFunction, Request, Response } from 'express';
import path from 'path';

type ApiErrorResponse = {
  error: {
    message: string;
    code?: string;
  };
};

const app = express();
const PORT = Number(process.env.PORT ?? 4002);
const FRONT_ORIGIN = process.env.FRONT_ORIGIN;
const KAKAO_REST_API_KEY = process.env.KAKAO_REST_API_KEY ?? '';
const KAKAO_REDIRECT_URI = process.env.KAKAO_REDIRECT_URI ?? `http://localhost:${process.env.PORT ?? 4002}/api/auth/kakao/callback`;

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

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

// Redirect to Kakao OAuth authorization page.
app.get('/api/auth/kakao', (_req: Request, res: Response) => {
  const url = new URL('https://kauth.kakao.com/oauth/authorize');
  url.searchParams.set('client_id', KAKAO_REST_API_KEY);
  url.searchParams.set('redirect_uri', KAKAO_REDIRECT_URI);
  url.searchParams.set('response_type', 'code');
  res.redirect(url.toString());
});

// Kakao OAuth callback: exchange authorization code for access token.
app.get('/api/auth/kakao/callback', async (req: Request, res: Response, next: NextFunction) => {
  const code = req.query.code as string | undefined;
  if (!code) {
    res.status(400).json({ error: { message: 'Missing authorization code', code: 'MISSING_CODE' } });
    return;
  }

  try {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: KAKAO_REST_API_KEY,
      redirect_uri: KAKAO_REDIRECT_URI,
      code,
    });

    const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const tokenData = await tokenRes.json() as Record<string, unknown>;

    if (!tokenRes.ok) {
      res.status(tokenRes.status).json({ error: { message: 'Kakao token exchange failed', code: 'KAKAO_TOKEN_ERROR', detail: tokenData } });
      return;
    }

    res.json({ ok: true, token: tokenData });
  } catch (err) {
    next(err);
  }
});

// Basic error handler (keeps API errors consistent).
app.use((err: unknown, _req: Request, res: Response<ApiErrorResponse>, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : 'Unexpected error';
  res.status(500).json({ error: { message, code: 'INTERNAL_ERROR' } });
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});

