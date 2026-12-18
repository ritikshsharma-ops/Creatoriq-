import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Facebook,
  Instagram,
  Link2,
  RefreshCw,
  Unlink,
  Youtube,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { isTrustedOAuthOrigin } from '../lib/oauthOrigin';
import type {
  LiveAccountAnalytics,
  LiveContentPost,
  ProviderConfigStatus,
  SocialProvider,
} from '../types/socialConnections';

interface ConnectAccountsSectionProps {
  onLiveAnalyticsChange?: (accounts: Partial<Record<SocialProvider, LiveAccountAnalytics>>) => void;
}

const PROVIDER_META: Record<
  SocialProvider,
  {
    title: string;
    description: string;
    accentColor: string;
    icon: typeof Youtube;
  }
> = {
  youtube: {
    title: 'YouTube',
    description: 'Connect your channel to pull subscriber counts, video views, and engagement insights.',
    accentColor: '#EF4444',
    icon: Youtube,
  },
  instagram: {
    title: 'Instagram',
    description: 'Connect your creator or business account to analyze Reels, Carousels, and reach.',
    accentColor: '#A78BFA',
    icon: Instagram,
  },
  facebook: {
    title: 'Facebook',
    description: 'Connect your creator Page to track Page followers, post reach, and audience shares.',
    accentColor: '#3B82F6',
    icon: Facebook,
  },
};

function shortenTitle(title: string, maxLen = 18): string {
  return title.length > maxLen ? `${title.slice(0, maxLen - 1)}…` : title;
}

function LivePostTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: LiveContentPost & { shortTitle: string } }>;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const post = payload[0].payload;
  return (
    <div className="max-w-[240px] rounded-lg border border-white/15 bg-[#070C1B]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="font-display text-xs font-semibold leading-snug text-white">{post.title}</p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <div className="flex justify-between gap-4">
          <span className="text-[#93C5FD]">Views / Reach</span>
          <span className="font-mono text-white">{post.views.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#34D399]">Engagement</span>
          <span className="font-mono text-white">{post.engagementRate.toFixed(1)}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#94A3B8]">Likes · Comments</span>
          <span className="font-mono text-white">
            {post.likes} · {post.comments}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ConnectAccountsSection({
  onLiveAnalyticsChange,
}: ConnectAccountsSectionProps) {
  const [providers, setProviders] = useState<ProviderConfigStatus[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [connectingProvider, setConnectingProvider] = useState<SocialProvider | null>(null);
  const [setupGuideProvider, setSetupGuideProvider] = useState<ProviderConfigStatus | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [liveAccounts, setLiveAccounts] = useState<
    Partial<Record<SocialProvider, LiveAccountAnalytics>>
  >({});
  const [fetchingInsightsFor, setFetchingInsightsFor] = useState<SocialProvider | null>(null);
  const [activeLiveTab, setActiveLiveTab] = useState<SocialProvider | null>(null);

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const activeAuthProviderRef = useRef<SocialProvider | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const fetchInsightsForProvider = useCallback(
    async (provider: SocialProvider) => {
      setFetchingInsightsFor(provider);
      setAuthError(null);
      try {
        const res = await fetch(`/api/connections/${provider}/insights`, {
          credentials: 'include',
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body?.error || `Could not load ${provider} insights.`);
        }
        const data = body as LiveAccountAnalytics;
        setLiveAccounts((prev) => {
          const next = { ...prev, [provider]: data };
          onLiveAnalyticsChange?.(next);
          return next;
        });
        setActiveLiveTab(provider);
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : `Failed to fetch ${provider} insights.`
        );
      } finally {
        setFetchingInsightsFor(null);
      }
    },
    [onLiveAnalyticsChange]
  );

  const refreshProviders = useCallback(
    async (autoFetch = true) => {
      try {
        const res = await fetch('/api/auth/providers', { credentials: 'include' });
        if (!res.ok) return;
        const data = (await res.json()) as { providers: ProviderConfigStatus[] };
        setProviders(data.providers);

        if (autoFetch) {
          const firstConnected = data.providers.find((p) => p.connected);
          if (firstConnected) {
            await fetchInsightsForProvider(firstConnected.provider);
          }
        }
      } catch {
        // Backend status unavailable
      } finally {
        setLoadingProviders(false);
      }
    },
    [fetchInsightsForProvider]
  );

  useEffect(() => {
    refreshProviders(true);
  }, [refreshProviders]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      const msgProvider = event.data?.provider as SocialProvider | undefined;
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && msgProvider) {
        stopPolling();
        popupRef.current = null;
        activeAuthProviderRef.current = null;
        setConnectingProvider(null);
        setAuthError(null);
        refreshProviders(false).then(() => fetchInsightsForProvider(msgProvider));
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        activeAuthProviderRef.current = null;
        setConnectingProvider(null);
        setAuthError(event.data?.error || 'Account connection was cancelled or declined.');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [fetchInsightsForProvider, refreshProviders, stopPolling]);

  const handleConnect = async (status: ProviderConfigStatus) => {
    setAuthError(null);
    if (!status.configured) {
      setSetupGuideProvider(status);
      return;
    }

    setSetupGuideProvider(null);
    setConnectingProvider(status.provider);
    activeAuthProviderRef.current = status.provider;

    try {
      const res = await fetch(`/api/auth/url?provider=${status.provider}`, {
        credentials: 'include',
      });
      const payload = (await res.json()) as {
        url?: string;
        error?: string;
        missingVars?: string[];
      };

      if (!res.ok || !payload.url) {
        if (payload.missingVars && payload.missingVars.length > 0) {
          setSetupGuideProvider(status);
        }
        throw new Error(payload.error || `Unable to start ${status.label} connection.`);
      }

      const popup = window.open(payload.url, 'oauth_popup', 'width=600,height=700');
      if (!popup) {
        setConnectingProvider(null);
        activeAuthProviderRef.current = null;
        setAuthError('Popups are blocked in your browser. Please allow popups to connect.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        const targetProvider = activeAuthProviderRef.current;
        activeAuthProviderRef.current = null;
        setConnectingProvider(null);
        if (targetProvider) {
          try {
            const checkRes = await fetch('/api/auth/providers', { credentials: 'include' });
            if (checkRes.ok) {
              const checkData = (await checkRes.json()) as {
                providers: ProviderConfigStatus[];
              };
              setProviders(checkData.providers);
              const matched = checkData.providers.find(
                (p) => p.provider === targetProvider && p.connected
              );
              if (matched) {
                await fetchInsightsForProvider(targetProvider);
              }
            }
          } catch {
            // Ignore transient close check error
          }
        }
      }, 500);
    } catch (err) {
      setConnectingProvider(null);
      activeAuthProviderRef.current = null;
      setAuthError(err instanceof Error ? err.message : 'Failed to initiate connection.');
    }
  };

  const handleDisconnect = async (provider: SocialProvider) => {
    setAuthError(null);
    try {
      const res = await fetch(`/api/auth/disconnect/${provider}`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Could not disconnect account.');
      }
      setLiveAccounts((prev) => {
        const next = { ...prev };
        delete next[provider];
        onLiveAnalyticsChange?.(next);
        return next;
      });
      setProviders((prev) =>
        prev.map((p) => (p.provider === provider ? { ...p, connected: false } : p))
      );
      if (activeLiveTab === provider) {
        const anotherConnected = providers.find(
          (p) => p.provider !== provider && p.connected
        );
        setActiveLiveTab(anotherConnected ? anotherConnected.provider : null);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Disconnect failed.');
    }
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const connectedProvidersList = providers.filter((p) => p.connected);
  const activeLiveData = activeLiveTab ? liveAccounts[activeLiveTab] : undefined;

  return (
    <section id="connect" className="border-b border-white/10 py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#60A5FA]">
              Creator Account Connections
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Connect YouTube, Instagram, and Facebook for live creator insights.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B4C0DB]">
              Authorize your creator accounts securely via official OAuth 2.0 to pull real channel
              metrics and post-level recommendations, or continue using the demonstration profiles
              below.
            </p>
          </div>
        </div>

        {/* 3 Platform Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {(loadingProviders
            ? (['youtube', 'instagram', 'facebook'] as SocialProvider[]).map((p) => ({
                provider: p,
                label: PROVIDER_META[p].title,
                configured: false,
                connected: false,
                callbackUrl: `${window.location.origin}/auth/callback/${p}`,
                missingVars: [],
                developerConsoleUrl: '',
                developerConsoleName: '',
              }))
            : providers
          ).map((status) => {
            const meta = PROVIDER_META[status.provider];
            const Icon = meta.icon;
            const isConnecting = connectingProvider === status.provider;
            const isFetching = fetchingInsightsFor === status.provider;

            return (
              <div
                key={status.provider}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1122] p-6 transition-colors duration-150 hover:border-white/20"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5" style={{ color: meta.accentColor }} />
                      <h3 className="font-display text-lg font-semibold text-white">
                        {meta.title}
                      </h3>
                    </div>

                    {status.connected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#34D399]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Connected</span>
                      </span>
                    ) : (
                      <span className="text-xs text-[#8D9BB9]">
                        {loadingProviders
                          ? 'Checking...'
                          : status.configured
                            ? 'Ready to Connect'
                            : 'Setup Required'}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#A9B6D3]">{meta.description}</p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                  {status.connected ? (
                    <>
                      <button
                        type="button"
                        onClick={() => fetchInsightsForProvider(status.provider)}
                        disabled={isFetching}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                        <span>{isFetching ? 'Syncing...' : 'Refresh Insights'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDisconnect(status.provider)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#060914] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <Unlink className="h-3.5 w-3.5" />
                        <span>Disconnect</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleConnect(status)}
                        disabled={loadingProviders || isConnecting}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        <span>
                          {isConnecting ? 'Authorizing...' : `Connect ${meta.title}`}
                        </span>
                      </button>
                      {!loadingProviders && !status.configured && (
                        <button
                          type="button"
                          onClick={() => setSetupGuideProvider(status)}
                          className="rounded-lg border border-white/15 bg-[#060914] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          Setup Guide
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Inline Error Alert */}
        {authError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FBBF24]/40 bg-[#1B170A] px-4 py-3 text-xs text-[#FDE68A]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
            <span>{authError}</span>
          </div>
        )}

        {/* Inline OAuth App Setup Guide when Secrets are not yet configured */}
        {setupGuideProvider && (
          <div className="animate-fade-in mt-6 rounded-xl border border-[#3B82F6]/35 bg-[#0C142B] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Configure {setupGuideProvider.label} OAuth Credentials
                </h3>
                <p className="mt-1 text-xs text-[#A9B6D3]">
                  Add your OAuth Client ID and Secret in AI Studio{' '}
                  <span className="font-semibold text-white">Settings &gt; Secrets</span> and
                  register the callback URL below in{' '}
                  <span className="text-white">{setupGuideProvider.developerConsoleName}</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSetupGuideProvider(null)}
                className="text-xs font-medium text-[#94A3B8] hover:text-white"
              >
                Dismiss
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#8D9BB9]">Authorized Redirect / Callback URL</p>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#060914] px-3 py-2">
                  <code className="truncate font-mono text-xs text-[#93C5FD]">
                    {`${window.location.origin}/auth/callback/${setupGuideProvider.provider}`}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        'cb',
                        `${window.location.origin}/auth/callback/${setupGuideProvider.provider}`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#CBD5E1] hover:text-white whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'cb' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#34D399]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#8D9BB9]">
                  Required Environment Variables (Settings &gt; Secrets)
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {setupGuideProvider.missingVars.map((envVar) => (
                    <code
                      key={envVar}
                      className="rounded-md border border-white/10 bg-[#060914] px-2.5 py-1.5 font-mono text-xs text-white"
                    >
                      {envVar}
                    </code>
                  ))}
                  {setupGuideProvider.developerConsoleUrl && (
                    <a
                      href={setupGuideProvider.developerConsoleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#93C5FD] hover:text-white"
                    >
                      <span>Open {setupGuideProvider.developerConsoleName}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Connected Account Insights Workspace (shown only when user connects a real account) */}
        {connectedProvidersList.length > 0 && activeLiveData && (
          <div className="animate-fade-up mt-8 rounded-xl border border-[#3B82F6]/30 bg-[#0B1122] p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-[#34D399]">
                  Live Connected Account · {activeLiveData.accountName} (
                  {activeLiveData.accountHandle})
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-white">
                  Real-Time Performance &amp; Creator Insights
                </h3>
              </div>

              {connectedProvidersList.length > 1 && (
                <div className="flex items-center gap-1 rounded-lg bg-[#060914] p-1">
                  {connectedProvidersList.map((item) => (
                    <button
                      key={item.provider}
                      type="button"
                      onClick={() => {
                        if (liveAccounts[item.provider]) {
                          setActiveLiveTab(item.provider);
                        } else {
                          fetchInsightsForProvider(item.provider);
                        }
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeLiveTab === item.provider
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#A9B6D3] hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live KPI Strip */}
            <div className="mt-5 grid grid-cols-2 gap-4 border-b border-white/10 pb-5 sm:grid-cols-4 tabular-nums">
              <div>
                <p className="text-xs text-[#8D9BB9]">Followers / Subscribers</p>
                <p className="mt-1 font-mono text-xl font-semibold text-white">
                  {activeLiveData.followers.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8D9BB9]">Recent Views / Reach</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#93C5FD]">
                  {activeLiveData.totalViews.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8D9BB9]">Avg Engagement Rate</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#34D399]">
                  {activeLiveData.avgEngagementRate.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8D9BB9]">Recent Posts Analyzed</p>
                <p className="mt-1 font-mono text-xl font-semibold text-white">
                  {activeLiveData.totalPostsAnalyzed}
                </p>
              </div>
            </div>

            {/* Live Recharts BarChart + Live Generated Insights */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h4 className="font-display text-sm font-semibold text-white">
                  Recent Content Performance
                </h4>
                {activeLiveData.posts.length === 0 ? (
                  <p className="mt-4 text-sm text-[#94A3B8]">
                    No recent posts were found on this account yet.
                  </p>
                ) : (
                  <div className="mt-3 h-[230px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={activeLiveData.posts.map((p) => ({
                          ...p,
                          shortTitle: shortenTitle(p.title),
                        }))}
                        layout="vertical"
                        margin={{ top: 4, right: 12, left: 4, bottom: 0 }}
                      >
                        <CartesianGrid
                          stroke="rgba(255,255,255,0.06)"
                          strokeDasharray="3 3"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          tickFormatter={(v: number) =>
                            v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
                          }
                          tick={{ fill: '#7B8AA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                          tickLine={false}
                          axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                        />
                        <YAxis
                          type="category"
                          dataKey="shortTitle"
                          width={120}
                          tick={{ fill: '#CBD5E1', fontSize: 11 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                          content={<LivePostTooltip />}
                        />
                        <Bar
                          dataKey="views"
                          fill="#3B82F6"
                          radius={[0, 4, 4, 0]}
                          barSize={18}
                          isAnimationActive={true}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-5 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <h4 className="font-display text-sm font-semibold text-white">
                  Personalized Insights Found for You
                </h4>
                <div className="mt-3 divide-y divide-white/10">
                  {activeLiveData.insights.map((ins) => (
                    <div key={ins.id} className="py-3 first:pt-1 last:pb-1">
                      <p className="text-[11px] font-medium text-[#93C5FD]">{ins.category}</p>
                      <p className="mt-0.5 text-sm font-semibold text-white">{ins.headline}</p>
                      <p className="mt-1 text-xs text-[#A9B6D3]">{ins.evidence}</p>
                      <p className="mt-1 text-xs font-medium text-[#34D399]">
                        Next step: {ins.action}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
