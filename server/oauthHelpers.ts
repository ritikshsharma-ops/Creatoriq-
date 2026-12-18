import crypto from 'node:crypto';

export type SocialProvider = 'youtube' | 'instagram' | 'facebook';

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_SESSIONS = 5000;

interface PendingStateEntry {
  provider: SocialProvider;
  nonceHash: string;
  expiresAt: number;
}

export interface ProviderTokenEntry {
  accessToken: string;
  expiresAt: number;
}

interface SessionRecord {
  tokens: Partial<Record<SocialProvider, ProviderTokenEntry>>;
  expiresAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __creatorIqPendingStates?: Map<string, PendingStateEntry>;
  __creatorIqSessions?: Map<string, SessionRecord>;
};

const pendingStates = (globalStore.__creatorIqPendingStates ??= new Map());
const sessions = (globalStore.__creatorIqSessions ??= new Map());

export const STATE_COOKIE_NAME = 'oauth_state_nonce';
export const SESSION_COOKIE_NAME = 'oauth_session';

export function isSocialProvider(value: string): value is SocialProvider {
  return value === 'youtube' || value === 'instagram' || value === 'facebook';
}

export function getAppUrl(): string {
  const raw = process.env['APP_URL'] || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function getExpectedOrigin(): string {
  try {
    return new URL(getAppUrl()).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export function isAllowedRequestOrigin(originHeader: string | undefined): boolean {
  return Boolean(originHeader && originHeader === getExpectedOrigin());
}

export function getRedirectUri(provider: SocialProvider): string {
  return `${getAppUrl()}/auth/callback/${provider}`;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function createOAuthState(provider: SocialProvider): { state: string; nonce: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }
  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS,
  });
  return { state, nonce };
}

export function consumeOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined,
  expectedProvider: SocialProvider
): boolean {
  if (!incomingState || !cookieNonce) return false;
  const entry = pendingStates.get(incomingState);
  if (!entry) return false;
  pendingStates.delete(incomingState); // Single-use
  if (entry.expiresAt <= Date.now()) return false;
  if (entry.provider !== expectedProvider) return false;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  return (
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf)
  );
}

export function saveProviderToken(
  sessionId: string,
  provider: SocialProvider,
  accessToken: string,
  expiresInSeconds?: number
): void {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }

  const existing = sessions.get(sessionId);
  const record: SessionRecord =
    existing && existing.expiresAt > now
      ? existing
      : { tokens: {}, expiresAt: now + SESSION_TTL_MS };

  const tokenTtlMs =
    typeof expiresInSeconds === 'number' && expiresInSeconds > 0
      ? Math.min(SESSION_TTL_MS, expiresInSeconds * 1000)
      : SESSION_TTL_MS;

  record.tokens[provider] = {
    accessToken,
    expiresAt: now + tokenTtlMs,
  };
  record.expiresAt = now + SESSION_TTL_MS;
  sessions.set(sessionId, record);
}

export function getProviderToken(
  sessionId: string | undefined,
  provider: SocialProvider
): string | null {
  if (!sessionId) return null;
  const record = sessions.get(sessionId);
  if (!record) return null;
  if (record.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }
  const entry = record.tokens[provider];
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    delete record.tokens[provider];
    return null;
  }
  return entry.accessToken;
}

export function getConnectedProviders(
  sessionId: string | undefined
): Record<SocialProvider, boolean> {
  return {
    youtube: Boolean(getProviderToken(sessionId, 'youtube')),
    instagram: Boolean(getProviderToken(sessionId, 'instagram')),
    facebook: Boolean(getProviderToken(sessionId, 'facebook')),
  };
}

export function removeProviderToken(
  sessionId: string | undefined,
  provider: SocialProvider
): void {
  if (!sessionId) return;
  const record = sessions.get(sessionId);
  if (!record) return;
  delete record.tokens[provider];
}

export function deleteSession(sessionId: string | undefined): void {
  if (sessionId) sessions.delete(sessionId);
}

export function renderOAuthCallbackHtml(
  success: boolean,
  provider: SocialProvider,
  errorMessage?: string
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS', provider }
    : {
        type: 'OAUTH_AUTH_ERROR',
        provider,
        error: errorMessage || 'Authentication failed',
      };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Connection successful. This window will close automatically.'
    : 'Connection could not be completed. You can close this window and try again.';

  return `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>CREATORIQ Account Connection</title></head>
  <body style="font-family: system-ui, sans-serif; background:#060914; color:#E6ECFA; padding:24px;">
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
