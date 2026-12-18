export type SocialProvider = 'youtube' | 'instagram' | 'facebook';

export interface ProviderConfigStatus {
  provider: SocialProvider;
  label: string;
  configured: boolean;
  connected: boolean;
  callbackUrl: string;
  missingVars: string[];
  developerConsoleUrl: string;
  developerConsoleName: string;
}

export interface LiveContentPost {
  id: string;
  title: string;
  format: 'Reels' | 'Carousels' | 'Long-Form';
  publishedDate: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
  status: 'High Performer' | 'Steady' | 'Engagement Drop';
  permalink?: string;
}

export interface LiveGeneratedInsight {
  id: string;
  category:
    | 'High-Performing Content'
    | 'Engagement Drop Detection'
    | 'Content Comparison'
    | 'Practical Recommendation';
  headline: string;
  evidence: string;
  action: string;
}

export interface LiveAccountAnalytics {
  provider: SocialProvider;
  accountName: string;
  accountHandle: string;
  followers: number;
  totalViews: number;
  avgEngagementRate: number;
  totalPostsAnalyzed: number;
  posts: LiveContentPost[];
  insights: LiveGeneratedInsight[];
  fetchedAt: string;
}
