import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  type SocialProvider,
  consumeOAuthState,
  createOAuthState,
  deleteSession,
  getConnectedProviders,
  getProviderToken,
  getRedirectUri,
  isAllowedRequestOrigin,
  isSocialProvider,
  removeProviderToken,
  renderOAuthCallbackHtml,
  saveProviderToken,
} from './server/oauthHelpers.ts';
import {
  ProviderApiError,
  fetchFacebookInsights,
  fetchInstagramInsights,
  fetchYouTubeInsights,
} from './server/socialAnalytics.ts';
import type { ProviderConfigStatus } from './src/types/socialConnections.ts';

interface ProviderOAuthSpec {
  label: string;
  clientIdEnv: string;
  clientSecretEnv: string;
  authorizeUrl: string;
  tokenUrl: string;
  scope: string;
  developerConsoleUrl: string;
  developerConsoleName: string;
}

const PROVIDER_SPECS: Record<SocialProvider, ProviderOAuthSpec> = {
  youtube: {
    label: 'YouTube',
    clientIdEnv: 'YOUTUBE_CLIENT_ID',
    clientSecretEnv: 'YOUTUBE_CLIENT_SECRET',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope:
      'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
    developerConsoleUrl: 'https://console.cloud.google.com/apis/credentials',
    developerConsoleName: 'Google Cloud Console',
  },
  instagram: {
    label: 'Instagram',
    clientIdEnv: 'INSTAGRAM_CLIENT_ID',
    clientSecretEnv: 'INSTAGRAM_CLIENT_SECRET',
    authorizeUrl: 'https://www.instagram.com/oauth/authorize',
    tokenUrl: 'https://api.instagram.com/oauth/access_token',
    scope: 'instagram_business_basic,instagram_business_manage_insights',
    developerConsoleUrl: 'https://developers.facebook.com/apps/',
    developerConsoleName: 'Meta for Developers',
  },
  facebook: {
    label: 'Facebook',
    clientIdEnv: 'FACEBOOK_CLIENT_ID',
    clientSecretEnv: 'FACEBOOK_CLIENT_SECRET',
    authorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scope: 'pages_show_list,pages_read_engagement,read_insights',
    developerConsoleUrl: 'https://developers.facebook.com/apps/',
    developerConsoleName: 'Meta for Developers',
  },
};

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

function getProviderMissingVars(provider: SocialProvider): string[] {
  const spec = PROVIDER_SPECS[provider];
  const missing: string[] = [];
  if (!process.env[spec.clientIdEnv]) missing.push(spec.clientIdEnv);
  if (!process.env[spec.clientSecretEnv]) missing.push(spec.clientSecretEnv);
  return missing;
}

// 1. Provider configuration + session connection status (never exposes tokens or secrets)
app.get('/api/auth/providers', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const connected = getConnectedProviders(sid);

  const providers: ProviderConfigStatus[] = (
    ['youtube', 'instagram', 'facebook'] as SocialProvider[]
  ).map((provider) => {
    const spec = PROVIDER_SPECS[provider];
    const missingVars = getProviderMissingVars(provider);
    return {
      provider,
      label: spec.label,
      configured: missingVars.length === 0,
      connected: connected[provider],
      callbackUrl: getRedirectUri(provider),
      missingVars,
      developerConsoleUrl: spec.developerConsoleUrl,
      developerConsoleName: spec.developerConsoleName,
    };
  });

  res.json({ providers });
});

// 2. Return provider's authorization URL directly and bind state to browser nonce cookie
app.get('/api/auth/url', (req, res) => {
  const rawProvider = typeof req.query['provider'] === 'string' ? req.query['provider'] : '';
  if (!isSocialProvider(rawProvider)) {
    res.status(400).json({ error: 'Unsupported platform requested.' });
    return;
  }

  const spec = PROVIDER_SPECS[rawProvider];
  const missingVars = getProviderMissingVars(rawProvider);
  if (missingVars.length > 0) {
    res.status(400).json({
      error: `${spec.label} OAuth credentials are not configured yet in Settings > Secrets.`,
      missingVars,
      callbackUrl: getRedirectUri(rawProvider),
    });
    return;
  }

  const clientId = process.env[spec.clientIdEnv] || '';
  const { state, nonce } = createOAuthState(rawProvider);

  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(rawProvider),
    response_type: 'code',
    scope: spec.scope,
    state,
  });

  if (rawProvider === 'youtube') {
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
  }

  res.json({ url: `${spec.authorizeUrl}?${params.toString()}` });
});

// 3. OAuth Callback Handler - register BOTH with and without trailing slash
app.get(['/auth/callback/:provider', '/auth/callback/:provider/'], async (req, res) => {
  const rawProvider = req.params['provider'] || '';
  if (!isSocialProvider(rawProvider)) {
    res.status(400).type('html').send(renderOAuthCallbackHtml(false, 'youtube', 'Invalid provider'));
    return;
  }

  const spec = PROVIDER_SPECS[rawProvider];
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  if (error || !code || !consumeOAuthState(state, stateNonce, rawProvider)) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, rawProvider, error || 'Invalid or expired OAuth state'));
    return;
  }

  try {
    const clientId = process.env[spec.clientIdEnv] || '';
    const clientSecret = process.env[spec.clientSecretEnv] || '';
    const redirectUri = getRedirectUri(rawProvider);

    let tokenResp: Response;
    if (rawProvider === 'facebook') {
      const tokenParams = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code,
      });
      tokenResp = await fetch(`${spec.tokenUrl}?${tokenParams.toString()}`);
    } else {
      tokenResp = await fetch(spec.tokenUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }),
      });
    }

    const tokenData = (await tokenResp.json()) as {
      access_token?: string;
      expires_in?: number;
      error?: string | { message?: string };
      error_message?: string;
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      const errMsg =
        typeof tokenData.error === 'string'
          ? tokenData.error
          : tokenData.error?.message || tokenData.error_message || 'Token exchange failed';
      throw new Error(errMsg);
    }

    const existingSid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const sessionId = existingSid || crypto.randomBytes(32).toString('hex');
    saveProviderToken(sessionId, rawProvider, tokenData.access_token, tokenData.expires_in);

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true, rawProvider));
  } catch (err) {
    console.error(`OAuth callback error (${rawProvider}):`, err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, rawProvider, 'Token exchange failed'));
  }
});

// 4. Fetch live insights for a connected provider
app.get('/api/connections/:provider/insights', async (req, res) => {
  const rawProvider = req.params['provider'] || '';
  if (!isSocialProvider(rawProvider)) {
    res.status(400).json({ error: 'Unsupported provider' });
    return;
  }

  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const token = getProviderToken(sid, rawProvider);
  if (!token) {
    res.status(401).json({ error: `${PROVIDER_SPECS[rawProvider].label} account is not connected.` });
    return;
  }

  try {
    let data;
    if (rawProvider === 'youtube') {
      data = await fetchYouTubeInsights(token);
    } else if (rawProvider === 'instagram') {
      data = await fetchInstagramInsights(token);
    } else {
      data = await fetchFacebookInsights(token);
    }
    res.json(data);
  } catch (err) {
    if (err instanceof ProviderApiError) {
      if (err.status === 401) {
        removeProviderToken(sid, rawProvider);
      }
      res.status(err.status).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Failed to load insights from platform API.' });
  }
});

// 5. Disconnect single provider or full logout (with strict Origin CSRF check)
app.post('/api/auth/disconnect/:provider', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const rawProvider = req.params['provider'] || '';
  if (!isSocialProvider(rawProvider)) {
    res.status(400).json({ error: 'Unsupported provider' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  removeProviderToken(sid, rawProvider);
  res.json({ ok: true });
});

app.post('/api/auth/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
