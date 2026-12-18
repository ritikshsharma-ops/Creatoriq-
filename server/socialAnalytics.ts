import type {
  LiveAccountAnalytics,
  LiveContentPost,
  LiveGeneratedInsight,
  SocialProvider,
} from '../src/types/socialConnections.ts';

export class ProviderApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

function buildInsightsFromPosts(
  provider: SocialProvider,
  posts: LiveContentPost[],
  avgEngagement: number
): LiveGeneratedInsight[] {
  if (posts.length === 0) {
    return [
      {
        id: `${provider}-empty`,
        category: 'Practical Recommendation',
        headline: 'Publish your first tracked posts to unlock comparison insights',
        evidence: 'No recent public posts were returned for this connected account yet.',
        action: 'Once new videos or posts are published, refresh to compare engagement.',
      },
    ];
  }

  const sortedByViews = [...posts].sort((a, b) => b.views - a.views);
  const sortedByEng = [...posts].sort((a, b) => b.engagementRate - a.engagementRate);
  const topPost = sortedByViews[0];
  const topEngPost = sortedByEng[0];
  const lowestEngPost = sortedByEng[sortedByEng.length - 1];

  const insights: LiveGeneratedInsight[] = [
    {
      id: `${provider}-top`,
      category: 'High-Performing Content',
      headline: `"${topPost.title.slice(0, 56)}" leads recent reach`,
      evidence: `Recorded ${topPost.views.toLocaleString('en-IN')} views/impressions and ${topPost.engagementRate.toFixed(1)}% engagement.`,
      action: `Study the opening hook and topic structure of "${topPost.title.slice(0, 40)}" for your next upload.`,
    },
  ];

  if (posts.length >= 2 && lowestEngPost.engagementRate < avgEngagement * 0.75) {
    insights.push({
      id: `${provider}-drop`,
      category: 'Engagement Drop Detection',
      headline: `"${lowestEngPost.title.slice(0, 52)}" dipped below your average engagement`,
      evidence: `Engagement was ${lowestEngPost.engagementRate.toFixed(1)}% compared to your ${avgEngagement.toFixed(1)}% recent average.`,
      action: 'Review the opening 3 seconds and title clarity to see where viewers tuned out.',
    });
  } else {
    insights.push({
      id: `${provider}-consistency`,
      category: 'Engagement Drop Detection',
      headline: 'Engagement remained steady across your recent uploads',
      evidence: `Most recent posts stayed close to your ${avgEngagement.toFixed(1)}% average engagement rate.`,
      action: 'Test a stronger call-to-question in captions to push comments and saves higher.',
    });
  }

  const formatGroups = new Map<string, { count: number; totalEng: number; totalViews: number }>();
  for (const post of posts) {
    const cur = formatGroups.get(post.format) ?? { count: 0, totalEng: 0, totalViews: 0 };
    cur.count += 1;
    cur.totalEng += post.engagementRate;
    cur.totalViews += post.views;
    formatGroups.set(post.format, cur);
  }

  let bestFormat = topEngPost.format;
  let bestFormatEng = topEngPost.engagementRate;
  for (const [fmt, stats] of formatGroups.entries()) {
    const mean = stats.totalEng / stats.count;
    if (mean >= bestFormatEng) {
      bestFormatEng = mean;
      bestFormat = fmt as LiveContentPost['format'];
    }
  }

  insights.push({
    id: `${provider}-compare`,
    category: 'Content Comparison',
    headline: `${bestFormat} delivered the strongest engagement in this batch`,
    evidence: `${bestFormat} averaged ${bestFormatEng.toFixed(1)}% engagement across your analyzed posts.`,
    action: `Allocate more of your upcoming weekly slots to ${bestFormat} while refining hooks.`,
  });

  insights.push({
    id: `${provider}-rec`,
    category: 'Practical Recommendation',
    headline: 'Replicate elements from your highest-engagement piece',
    evidence: `"${topEngPost.title.slice(0, 48)}" achieved a ${topEngPost.engagementRate.toFixed(1)}% interaction ratio.`,
    action: 'Turn that winning topic into a follow-up part 2 or a concise checklist format.',
  });

  return insights;
}

function classifyStatus(
  engagementRate: number,
  avgEngagement: number
): LiveContentPost['status'] {
  if (engagementRate >= avgEngagement * 1.15 && engagementRate > 0) return 'High Performer';
  if (engagementRate < avgEngagement * 0.75) return 'Engagement Drop';
  return 'Steady';
}

function formatIsoDay(iso?: string): string {
  if (!iso) return 'Recent';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export async function fetchYouTubeInsights(accessToken: string): Promise<LiveAccountAnalytics> {
  const channelRes = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (channelRes.status === 401) {
    throw new ProviderApiError('YouTube session expired. Please reconnect your channel.', 401);
  }
  const channelJson = (await channelRes.json()) as {
    items?: Array<{
      id: string;
      snippet?: { title?: string; customUrl?: string };
      statistics?: { subscriberCount?: string; viewCount?: string; videoCount?: string };
      contentDetails?: { relatedPlaylists?: { uploads?: string } };
    }>;
    error?: { message?: string };
  };

  if (!channelRes.ok) {
    throw new ProviderApiError(
      channelJson.error?.message || 'Unable to fetch YouTube channel data.',
      channelRes.status
    );
  }

  const channel = channelJson.items?.[0];
  if (!channel) {
    throw new ProviderApiError('No YouTube channel found on this Google account.', 404);
  }

  const subscribers = Number(channel.statistics?.subscriberCount || 0);
  const channelTotalViews = Number(channel.statistics?.viewCount || 0);
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;

  const videoIds: string[] = [];
  if (uploadsPlaylistId) {
    const plRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=8&playlistId=${encodeURIComponent(
        uploadsPlaylistId
      )}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (plRes.ok) {
      const plJson = (await plRes.json()) as {
        items?: Array<{ contentDetails?: { videoId?: string } }>;
      };
      for (const item of plJson.items ?? []) {
        if (item.contentDetails?.videoId) videoIds.push(item.contentDetails.videoId);
      }
    }
  }

  const rawPosts: Array<Omit<LiveContentPost, 'status'>> = [];
  if (videoIds.length > 0) {
    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(
        videoIds.join(',')
      )}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (videosRes.ok) {
      const videosJson = (await videosRes.json()) as {
        items?: Array<{
          id: string;
          snippet?: { title?: string; publishedAt?: string };
          statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
          contentDetails?: { duration?: string };
        }>;
      };
      for (const v of videosJson.items ?? []) {
        const views = Number(v.statistics?.viewCount || 0);
        const likes = Number(v.statistics?.likeCount || 0);
        const comments = Number(v.statistics?.commentCount || 0);
        const engagementRate = views > 0 ? ((likes + comments) / views) * 100 : 0;
        const duration = v.contentDetails?.duration || '';
        const isShort = /^PT(?:\d+S|[01]M\d*S)$/.test(duration);
        rawPosts.push({
          id: v.id,
          title: v.snippet?.title || 'Untitled Video',
          format: isShort ? 'Reels' : 'Long-Form',
          publishedDate: formatIsoDay(v.snippet?.publishedAt),
          views,
          likes,
          comments,
          shares: 0,
          engagementRate: Math.round(engagementRate * 10) / 10,
          permalink: `https://www.youtube.com/watch?v=${v.id}`,
        });
      }
    }
  }

  const avgEngagementRate =
    rawPosts.length > 0
      ? Math.round(
          (rawPosts.reduce((sum, p) => sum + p.engagementRate, 0) / rawPosts.length) * 10
        ) / 10
      : 0;

  const posts: LiveContentPost[] = rawPosts.map((p) => ({
    ...p,
    status: classifyStatus(p.engagementRate, avgEngagementRate),
  }));

  const recentViewsSum = posts.reduce((sum, p) => sum + p.views, 0);

  return {
    provider: 'youtube',
    accountName: channel.snippet?.title || 'YouTube Channel',
    accountHandle: channel.snippet?.customUrl || channel.id,
    followers: subscribers,
    totalViews: recentViewsSum > 0 ? recentViewsSum : channelTotalViews,
    avgEngagementRate,
    totalPostsAnalyzed: posts.length,
    posts,
    insights: buildInsightsFromPosts('youtube', posts, avgEngagementRate),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchInstagramInsights(accessToken: string): Promise<LiveAccountAnalytics> {
  const meRes = await fetch(
    `https://graph.instagram.com/v21.0/me?fields=id,username,account_type,followers_count,media_count&access_token=${encodeURIComponent(
      accessToken
    )}`
  );

  if (meRes.status === 401 || meRes.status === 400) {
    const errBody = (await meRes.json().catch(() => ({}))) as {
      error?: { message?: string; code?: number };
    };
    if (errBody.error?.code === 190 || meRes.status === 401) {
      throw new ProviderApiError(
        'Instagram session expired. Please reconnect your account.',
        401
      );
    }
    throw new ProviderApiError(
      errBody.error?.message || 'Unable to fetch Instagram profile.',
      meRes.status
    );
  }

  const meJson = (await meRes.json()) as {
    id: string;
    username?: string;
    followers_count?: number;
  };

  const mediaRes = await fetch(
    `https://graph.instagram.com/v21.0/me/media?fields=id,caption,media_type,timestamp,like_count,comments_count,permalink&limit=8&access_token=${encodeURIComponent(
      accessToken
    )}`
  );

  const mediaJson = (await mediaRes.json().catch(() => ({}))) as {
    data?: Array<{
      id: string;
      caption?: string;
      media_type?: string;
      timestamp?: string;
      like_count?: number;
      comments_count?: number;
      permalink?: string;
    }>;
  };

  const followers = Number(meJson.followers_count || 0);
  const rawPosts: Array<Omit<LiveContentPost, 'status'>> = [];

  for (const item of mediaJson.data ?? []) {
    let reachOrViews = 0;
    try {
      const insRes = await fetch(
        `https://graph.instagram.com/v21.0/${encodeURIComponent(
          item.id
        )}/insights?metric=reach&access_token=${encodeURIComponent(accessToken)}`
      );
      if (insRes.ok) {
        const insJson = (await insRes.json()) as {
          data?: Array<{ values?: Array<{ value?: number }> }>;
        };
        reachOrViews = Number(insJson.data?.[0]?.values?.[0]?.value || 0);
      }
    } catch {
      // Insights metric may not be available on all media types; fall back cleanly
    }

    const likes = Number(item.like_count || 0);
    const comments = Number(item.comments_count || 0);
    const denominator = reachOrViews > 0 ? reachOrViews : Math.max(1, followers);
    const engagementRate = ((likes + comments) / denominator) * 100;
    const format: LiveContentPost['format'] =
      item.media_type === 'CAROUSEL_ALBUM'
        ? 'Carousels'
        : item.media_type === 'VIDEO' || item.media_type === 'REELS'
          ? 'Reels'
          : 'Carousels';

    const firstLine = (item.caption || '').split('\n')[0].trim();

    rawPosts.push({
      id: item.id,
      title: firstLine ? firstLine.slice(0, 64) : `${format} Post`,
      format,
      publishedDate: formatIsoDay(item.timestamp),
      views: reachOrViews,
      likes,
      comments,
      shares: 0,
      engagementRate: Math.round(engagementRate * 10) / 10,
      permalink: item.permalink,
    });
  }

  const avgEngagementRate =
    rawPosts.length > 0
      ? Math.round(
          (rawPosts.reduce((sum, p) => sum + p.engagementRate, 0) / rawPosts.length) * 10
        ) / 10
      : 0;

  const posts = rawPosts.map((p) => ({
    ...p,
    status: classifyStatus(p.engagementRate, avgEngagementRate),
  }));

  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);

  return {
    provider: 'instagram',
    accountName: meJson.username ? `@${meJson.username}` : 'Instagram Creator',
    accountHandle: meJson.username ? `@${meJson.username}` : meJson.id,
    followers,
    totalViews,
    avgEngagementRate,
    totalPostsAnalyzed: posts.length,
    posts,
    insights: buildInsightsFromPosts('instagram', posts, avgEngagementRate),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchFacebookInsights(accessToken: string): Promise<LiveAccountAnalytics> {
  const accountsRes = await fetch(
    `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,followers_count,fan_count,access_token&access_token=${encodeURIComponent(
      accessToken
    )}`
  );

  if (accountsRes.status === 401 || accountsRes.status === 400) {
    const errBody = (await accountsRes.json().catch(() => ({}))) as {
      error?: { message?: string; code?: number };
    };
    if (errBody.error?.code === 190 || accountsRes.status === 401) {
      throw new ProviderApiError(
        'Facebook session expired. Please reconnect your Page.',
        401
      );
    }
    throw new ProviderApiError(
      errBody.error?.message || 'Unable to fetch Facebook Pages.',
      accountsRes.status
    );
  }

  const accountsJson = (await accountsRes.json()) as {
    data?: Array<{
      id: string;
      name?: string;
      followers_count?: number;
      fan_count?: number;
      access_token?: string;
    }>;
  };

  const page = accountsJson.data?.[0];
  if (!page) {
    throw new ProviderApiError(
      'No managed Facebook Page was found on this account. Connect an account that manages a creator Page.',
      404
    );
  }

  const pageToken = page.access_token || accessToken;
  const followers = Number(page.followers_count ?? page.fan_count ?? 0);

  const postsRes = await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(
      page.id
    )}/posts?fields=id,message,created_time,permalink_url,shares,likes.summary(true),comments.summary(true)&limit=8&access_token=${encodeURIComponent(
      pageToken
    )}`
  );

  const postsJson = (await postsRes.json().catch(() => ({}))) as {
    data?: Array<{
      id: string;
      message?: string;
      created_time?: string;
      permalink_url?: string;
      shares?: { count?: number };
      likes?: { summary?: { total_count?: number } };
      comments?: { summary?: { total_count?: number } };
    }>;
  };

  const rawPosts: Array<Omit<LiveContentPost, 'status'>> = [];

  for (const post of postsJson.data ?? []) {
    const likes = Number(post.likes?.summary?.total_count || 0);
    const comments = Number(post.comments?.summary?.total_count || 0);
    const shares = Number(post.shares?.count || 0);

    let impressions = 0;
    try {
      const insRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(
          post.id
        )}/insights?metric=post_impressions_unique&access_token=${encodeURIComponent(pageToken)}`
      );
      if (insRes.ok) {
        const insJson = (await insRes.json()) as {
          data?: Array<{ values?: Array<{ value?: number }> }>;
        };
        impressions = Number(insJson.data?.[0]?.values?.[0]?.value || 0);
      }
    } catch {
      // Optional insight metric
    }

    const denominator = impressions > 0 ? impressions : Math.max(1, followers);
    const engagementRate = ((likes + comments + shares) / denominator) * 100;
    const firstLine = (post.message || '').split('\n')[0].trim();

    rawPosts.push({
      id: post.id,
      title: firstLine ? firstLine.slice(0, 64) : 'Facebook Page Post',
      format: 'Carousels',
      publishedDate: formatIsoDay(post.created_time),
      views: impressions,
      likes,
      comments,
      shares,
      engagementRate: Math.round(engagementRate * 10) / 10,
      permalink: post.permalink_url,
    });
  }

  const avgEngagementRate =
    rawPosts.length > 0
      ? Math.round(
          (rawPosts.reduce((sum, p) => sum + p.engagementRate, 0) / rawPosts.length) * 10
        ) / 10
      : 0;

  const posts = rawPosts.map((p) => ({
    ...p,
    status: classifyStatus(p.engagementRate, avgEngagementRate),
  }));

  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);

  return {
    provider: 'facebook',
    accountName: page.name || 'Facebook Page',
    accountHandle: `Page ID · ${page.id}`,
    followers,
    totalViews,
    avgEngagementRate,
    totalPostsAnalyzed: posts.length,
    posts,
    insights: buildInsightsFromPosts('facebook', posts, avgEngagementRate),
    fetchedAt: new Date().toISOString(),
  };
}
