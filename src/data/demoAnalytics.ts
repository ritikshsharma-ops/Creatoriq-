export type TimeframeKey = '7d' | '30d';
export type ContentFormat = 'All' | 'Reels' | 'Carousels' | 'Long-Form';
export type PerformanceStatus = 'High Performer' | 'Steady' | 'Engagement Drop';

export interface WeeklyPoint {
  label: string;
  views: number;
  reach: number;
  engagementRate: number;
}

export interface ReelComparisonItem {
  id: string;
  title: string;
  durationSec: number;
  views: number;
  reach: number;
  engagementRate: number;
  saves: number;
  shares: number;
  hookRetentionPct: number;
  note: string;
}

export interface ContentStatRow {
  id: string;
  title: string;
  format: Exclude<ContentFormat, 'All'>;
  publishedDate: string;
  views: number;
  reach: number;
  engagementRate: number;
  savesShares: number;
  status: PerformanceStatus;
}

export interface CreatorInsightItem {
  id: string;
  category:
    | 'High-Performing Content'
    | 'Engagement Drop Detection'
    | 'Content Comparison'
    | 'Improvement Opportunity'
    | 'Practical Recommendation';
  headline: string;
  evidence: string;
  action: string;
}

export const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const HEATMAP_HOURS = ['8 AM', '11 AM', '2 PM', '5 PM', '7 PM', '9 PM', '11 PM'] as const;

export interface HeatmapSlot {
  day: (typeof HEATMAP_DAYS)[number];
  hour: (typeof HEATMAP_HOURS)[number];
  activityScore: number; // 0-100 sample audience responsiveness
  reachLiftPct: number; // % lift vs weekly average
  recommendedFormat: Exclude<ContentFormat, 'All'>;
}

export interface BestTimeHeatmapConfig {
  peakWindowLabel: string;
  secondaryWindowLabel: string;
  actionSummary: string;
  slots: HeatmapSlot[];
}

export interface DemoCreatorProfile {
  id: string;
  label: string;
  nicheDescriptor: string;
  sampleFollowerBase: number;
  kpis: Record<
    TimeframeKey,
    {
      totalViews: number;
      viewsDelta: string;
      contentReach: number;
      reachDelta: string;
      engagementRate: number;
      engagementDelta: string;
      followerGrowth: number;
      followerDelta: string;
    }
  >;
  weeklySeries: Record<TimeframeKey, WeeklyPoint[]>;
  reelComparisons: ReelComparisonItem[];
  contentStats: ContentStatRow[];
  insights: CreatorInsightItem[];
  bestTimeHeatmap: BestTimeHeatmapConfig;
}

function buildHeatmapSlots(
  matrix: number[][],
  preferredPeakFormat: Exclude<ContentFormat, 'All'>,
  secondaryFormat: Exclude<ContentFormat, 'All'>
): HeatmapSlot[] {
  const slots: HeatmapSlot[] = [];
  HEATMAP_HOURS.forEach((hour, hIdx) => {
    HEATMAP_DAYS.forEach((day, dIdx) => {
      const score = matrix[hIdx][dIdx];
      const reachLiftPct = Math.round((score - 52) * 0.85);
      const recommendedFormat =
        score >= 78 ? preferredPeakFormat : score >= 58 ? secondaryFormat : 'Long-Form';
      slots.push({
        day,
        hour,
        activityScore: score,
        reachLiftPct,
        recommendedFormat,
      });
    });
  });
  return slots;
}

export const DEMO_PROFILES: DemoCreatorProfile[] = [
  {
    id: 'tech-explainer',
    label: 'Tech Explainer',
    nicheDescriptor: 'Sample emerging tech & gadget tutorial creator (Fictional demo data)',
    sampleFollowerBase: 4820,
    kpis: {
      '7d': {
        totalViews: 24680,
        viewsDelta: '+18.4% vs prior 7 days',
        contentReach: 17940,
        reachDelta: '+14.2% unique accounts',
        engagementRate: 6.4,
        engagementDelta: '+0.9 pts engagement lift',
        followerGrowth: 245,
        followerDelta: '+5.3% audience growth',
      },
      '30d': {
        totalViews: 94120,
        viewsDelta: '+22.1% vs prior 30 days',
        contentReach: 68450,
        reachDelta: '+19.0% unique accounts',
        engagementRate: 6.1,
        engagementDelta: '+0.6 pts engagement lift',
        followerGrowth: 910,
        followerDelta: '+23.2% audience growth',
      },
    },
    weeklySeries: {
      '7d': [
        { label: 'Mon', views: 2410, reach: 1820, engagementRate: 5.4 },
        { label: 'Tue', views: 3890, reach: 2850, engagementRate: 6.8 },
        { label: 'Wed', views: 3120, reach: 2290, engagementRate: 5.9 },
        { label: 'Thu', views: 5240, reach: 3740, engagementRate: 7.4 },
        { label: 'Fri', views: 4180, reach: 3010, engagementRate: 6.6 },
        { label: 'Sat', views: 3420, reach: 2470, engagementRate: 6.1 },
        { label: 'Sun', views: 2420, reach: 1760, engagementRate: 5.5 },
      ],
      '30d': [
        { label: 'Week 1', views: 18400, reach: 13200, engagementRate: 5.5 },
        { label: 'Week 2', views: 21900, reach: 15800, engagementRate: 5.9 },
        { label: 'Week 3', views: 29140, reach: 21510, engagementRate: 6.7 },
        { label: 'Week 4', views: 24680, reach: 17940, engagementRate: 6.4 },
      ],
    },
    reelComparisons: [
      {
        id: 'reel-1',
        title: '3 Free Audio Fixes for Phone Video',
        durationSec: 38,
        views: 8420,
        reach: 6210,
        engagementRate: 7.9,
        saves: 412,
        shares: 188,
        hookRetentionPct: 76,
        note: 'Opened with immediate before/after sound comparison in the first 3 seconds.',
      },
      {
        id: 'reel-2',
        title: 'Budget Desk Lighting Under ₹1,500',
        durationSec: 44,
        views: 6890,
        reach: 5040,
        engagementRate: 7.1,
        saves: 336,
        shares: 124,
        hookRetentionPct: 71,
        note: 'Clear price constraint in frame title drove strong save-to-view ratio.',
      },
      {
        id: 'reel-3',
        title: 'My Camera Bag Breakdown 2026',
        durationSec: 62,
        views: 2140,
        reach: 1680,
        engagementRate: 3.4,
        saves: 48,
        shares: 19,
        hookRetentionPct: 44,
        note: 'Slow 9-second intro caused early viewer drop-off before gear list started.',
      },
      {
        id: 'reel-4',
        title: 'Export Settings for Crisp Reels',
        durationSec: 31,
        views: 5340,
        reach: 3980,
        engagementRate: 6.8,
        saves: 295,
        shares: 97,
        hookRetentionPct: 73,
        note: 'High bookmark rate from creators saving settings checklist for later.',
      },
      {
        id: 'reel-5',
        title: 'Unboxing Weekly Desk Accessories',
        durationSec: 55,
        views: 1890,
        reach: 1410,
        engagementRate: 3.8,
        saves: 39,
        shares: 14,
        hookRetentionPct: 48,
        note: 'Generic unboxing format underperformed problem-solving tutorials.',
      },
    ],
    contentStats: [
      {
        id: 'cs-1',
        title: '3 Free Audio Fixes for Phone Video',
        format: 'Reels',
        publishedDate: 'Day 04',
        views: 8420,
        reach: 6210,
        engagementRate: 7.9,
        savesShares: 600,
        status: 'High Performer',
      },
      {
        id: 'cs-2',
        title: 'Budget Desk Lighting Under ₹1,500',
        format: 'Reels',
        publishedDate: 'Day 02',
        views: 6890,
        reach: 5040,
        engagementRate: 7.1,
        savesShares: 460,
        status: 'High Performer',
      },
      {
        id: 'cs-3',
        title: 'Export Settings for Crisp Reels',
        format: 'Reels',
        publishedDate: 'Day 06',
        views: 5340,
        reach: 3980,
        engagementRate: 6.8,
        savesShares: 392,
        status: 'High Performer',
      },
      {
        id: 'cs-4',
        title: 'Beginner Mic Placement Diagram',
        format: 'Carousels',
        publishedDate: 'Day 05',
        views: 3180,
        reach: 2490,
        engagementRate: 6.2,
        savesShares: 214,
        status: 'Steady',
      },
      {
        id: 'cs-5',
        title: 'Editing Workflow: Raw Clip to Final Cut',
        format: 'Long-Form',
        publishedDate: 'Day 03',
        views: 2950,
        reach: 2180,
        engagementRate: 5.8,
        savesShares: 148,
        status: 'Steady',
      },
      {
        id: 'cs-6',
        title: 'My Camera Bag Breakdown 2026',
        format: 'Reels',
        publishedDate: 'Day 01',
        views: 2140,
        reach: 1680,
        engagementRate: 3.4,
        savesShares: 67,
        status: 'Engagement Drop',
      },
      {
        id: 'cs-7',
        title: 'Unboxing Weekly Desk Accessories',
        format: 'Reels',
        publishedDate: 'Day 07',
        views: 1890,
        reach: 1410,
        engagementRate: 3.8,
        savesShares: 53,
        status: 'Engagement Drop',
      },
    ],
    insights: [
      {
        id: 'ins-1',
        category: 'High-Performing Content',
        headline: 'Problem-solution Reels under 45s lead channel saves',
        evidence: 'Audio fixes and export settings averaged 7.4% engagement and 496 saves/shares.',
        action: 'Prioritize 30–45 second tutorials tackling one specific creator bottleneck.',
      },
      {
        id: 'ins-2',
        category: 'Engagement Drop Detection',
        headline: 'Two gear-showcase Reels dropped below 4.0% engagement',
        evidence: 'Camera bag and unboxing clips lost 52% of viewers in the first 9 seconds.',
        action: 'Replace slow intro greetings with an immediate visual result in frame one.',
      },
      {
        id: 'ins-3',
        category: 'Content Comparison',
        headline: 'Actionable tutorials outperform passive gear reviews by 3.4x views',
        evidence: 'Tutorial Reels averaged 6,883 views vs. 2,015 views for gear showcases.',
        action: 'Shift gear mentions into practical "how I lit this shot" workflow clips.',
      },
      {
        id: 'ins-4',
        category: 'Improvement Opportunity',
        headline: 'Visual Carousel checklists show steady saves with room to scale',
        evidence: 'Mic placement Carousel held a 6.2% engagement rate despite lower impressions.',
        action: 'Publish a companion Carousel recap 48 hours after your top weekly Reel.',
      },
      {
        id: 'ins-5',
        category: 'Practical Recommendation',
        headline: 'Concentrate key uploads around Tuesday and Thursday windows',
        evidence: 'Mid-week demonstration data recorded 38% higher average reach than Sunday uploads.',
        action: 'Schedule your flagship tutorial on Thursday and reserve Sunday for lighter recaps.',
      },
    ],
    bestTimeHeatmap: {
      peakWindowLabel: 'Thu · 7 PM (Score 96 · +37% reach lift)',
      secondaryWindowLabel: 'Tue · 7 PM (Score 91)',
      actionSummary:
        'Mid-week evening hours (7 PM–9 PM) catch tech learners after classes and work; avoid posting key tutorials on Sunday afternoons.',
      slots: buildHeatmapSlots(
        [
          [32, 38, 34, 41, 36, 29, 24], // 8 AM
          [44, 52, 48, 55, 49, 46, 38], // 11 AM
          [48, 56, 51, 60, 54, 58, 42], // 2 PM
          [62, 74, 65, 79, 71, 66, 49], // 5 PM
          [72, 91, 76, 96, 84, 70, 54], // 7 PM
          [66, 86, 71, 90, 81, 64, 51], // 9 PM
          [42, 54, 47, 58, 56, 48, 36], // 11 PM
        ],
        'Reels',
        'Carousels'
      ),
    },
  },
  {
    id: 'study-vlog',
    label: 'Study & Productivity',
    nicheDescriptor: 'Sample student study methods & exam prep creator (Fictional demo data)',
    sampleFollowerBase: 3150,
    kpis: {
      '7d': {
        totalViews: 19340,
        viewsDelta: '+15.6% vs prior 7 days',
        contentReach: 14120,
        reachDelta: '+12.8% unique accounts',
        engagementRate: 7.2,
        engagementDelta: '+1.1 pts engagement lift',
        followerGrowth: 192,
        followerDelta: '+6.1% audience growth',
      },
      '30d': {
        totalViews: 71800,
        viewsDelta: '+19.4% vs prior 30 days',
        contentReach: 53400,
        reachDelta: '+16.5% unique accounts',
        engagementRate: 6.8,
        engagementDelta: '+0.8 pts engagement lift',
        followerGrowth: 720,
        followerDelta: '+29.6% audience growth',
      },
    },
    weeklySeries: {
      '7d': [
        { label: 'Mon', views: 3120, reach: 2280, engagementRate: 7.4 },
        { label: 'Tue', views: 2640, reach: 1950, engagementRate: 6.8 },
        { label: 'Wed', views: 2210, reach: 1640, engagementRate: 6.1 },
        { label: 'Thu', views: 2890, reach: 2110, engagementRate: 7.0 },
        { label: 'Fri', views: 1980, reach: 1460, engagementRate: 5.9 },
        { label: 'Sat', views: 3040, reach: 2210, engagementRate: 7.6 },
        { label: 'Sun', views: 3460, reach: 2470, engagementRate: 8.1 },
      ],
      '30d': [
        { label: 'Week 1', views: 14200, reach: 10500, engagementRate: 6.2 },
        { label: 'Week 2', views: 17650, reach: 13100, engagementRate: 6.6 },
        { label: 'Week 3', views: 20610, reach: 15680, engagementRate: 7.1 },
        { label: 'Week 4', views: 19340, reach: 14120, engagementRate: 7.2 },
      ],
    },
    reelComparisons: [
      {
        id: 'st-1',
        title: '50-Minute Active Recall Loop',
        durationSec: 34,
        views: 6480,
        reach: 4820,
        engagementRate: 8.4,
        saves: 490,
        shares: 145,
        hookRetentionPct: 79,
        note: 'Clear timer overlay and notebook layout resonated strongly with exam students.',
      },
      {
        id: 'st-2',
        title: 'Sunday Weekly Revision Planner',
        durationSec: 41,
        views: 5720,
        reach: 4190,
        engagementRate: 7.8,
        saves: 415,
        shares: 112,
        hookRetentionPct: 74,
        note: 'Weekend planning routine drove high Sunday saves.',
      },
      {
        id: 'st-3',
        title: 'Day in My Life: 6 AM Desk Reset',
        durationSec: 52,
        views: 3180,
        reach: 2410,
        engagementRate: 6.0,
        saves: 120,
        shares: 38,
        hookRetentionPct: 62,
        note: 'Aesthetic routine held steady watch time but triggered fewer saves.',
      },
      {
        id: 'st-4',
        title: 'Stationery Haul September',
        durationSec: 48,
        views: 1520,
        reach: 1180,
        engagementRate: 3.9,
        saves: 34,
        shares: 11,
        hookRetentionPct: 45,
        note: 'Audience showed low interest in product hauls compared to study techniques.',
      },
      {
        id: 'st-5',
        title: 'How I Organize Formula Sheets',
        durationSec: 29,
        views: 4910,
        reach: 3640,
        engagementRate: 7.5,
        saves: 378,
        shares: 96,
        hookRetentionPct: 75,
        note: 'Concise top-down camera framing boosted completion rate.',
      },
    ],
    contentStats: [
      {
        id: 'ss-1',
        title: '50-Minute Active Recall Loop',
        format: 'Reels',
        publishedDate: 'Day 07',
        views: 6480,
        reach: 4820,
        engagementRate: 8.4,
        savesShares: 635,
        status: 'High Performer',
      },
      {
        id: 'ss-2',
        title: 'Sunday Weekly Revision Planner',
        format: 'Reels',
        publishedDate: 'Day 01',
        views: 5720,
        reach: 4190,
        engagementRate: 7.8,
        savesShares: 527,
        status: 'High Performer',
      },
      {
        id: 'ss-3',
        title: 'How I Organize Formula Sheets',
        format: 'Reels',
        publishedDate: 'Day 06',
        views: 4910,
        reach: 3640,
        engagementRate: 7.5,
        savesShares: 474,
        status: 'High Performer',
      },
      {
        id: 'ss-4',
        title: 'Exam Week Sleep & Focus Checklist',
        format: 'Carousels',
        publishedDate: 'Day 04',
        views: 3420,
        reach: 2610,
        engagementRate: 6.9,
        savesShares: 298,
        status: 'Steady',
      },
      {
        id: 'ss-5',
        title: 'Full 2-Hour Pomodoro Study With Me',
        format: 'Long-Form',
        publishedDate: 'Day 02',
        views: 2890,
        reach: 2140,
        engagementRate: 6.2,
        savesShares: 164,
        status: 'Steady',
      },
      {
        id: 'ss-6',
        title: 'Stationery Haul September',
        format: 'Reels',
        publishedDate: 'Day 05',
        views: 1520,
        reach: 1180,
        engagementRate: 3.9,
        savesShares: 45,
        status: 'Engagement Drop',
      },
    ],
    insights: [
      {
        id: 'si-1',
        category: 'High-Performing Content',
        headline: 'Template-driven study routines generate the highest save ratios',
        evidence: 'Active recall and formula-sheet Reels averaged 8.0% engagement and 545 saves/shares.',
        action: 'Continue turning personal study systems into repeatable one-page templates.',
      },
      {
        id: 'si-2',
        category: 'Engagement Drop Detection',
        headline: 'Friday stationery haul underperformed channel baseline by 49%',
        evidence: 'Engagement dropped to 3.9% with only 45 combined saves and shares.',
        action: 'Pause standalone product hauls and integrate tool tips inside study tutorials.',
      },
      {
        id: 'si-3',
        category: 'Content Comparison',
        headline: 'Short 30-second method Reels beat 50-second vlogs on retention',
        evidence: 'Sub-35s Reels maintained 77% 3-second hook retention versus 62% on daily vlogs.',
        action: 'Keep lifestyle vlogs concise or split them into focused micro-tips.',
      },
      {
        id: 'si-4',
        category: 'Improvement Opportunity',
        headline: 'Weekend planning uploads peak in organic shares',
        evidence: 'Saturday and Sunday posts delivered 33% higher engagement than weekday afternoons.',
        action: 'Publish weekly revision frameworks on Sunday evenings when students plan ahead.',
      },
      {
        id: 'si-5',
        category: 'Practical Recommendation',
        headline: 'Pin a summary Carousel alongside your top Reel of the week',
        evidence: 'Checklists maintain strong bookmarking even after initial Reel reach slows down.',
        action: 'Convert your top-performing Reel steps into a 5-slide Carousel every Wednesday.',
      },
    ],
    bestTimeHeatmap: {
      peakWindowLabel: 'Sun · 7 PM (Score 95 · +37% reach lift)',
      secondaryWindowLabel: 'Mon · 8 AM (Score 88)',
      actionSummary:
        'Student audiences spike during Sunday evening weekly planning and Monday morning desk resets; Friday mid-day sees the lowest save rate.',
      slots: buildHeatmapSlots(
        [
          [88, 74, 68, 72, 54, 62, 58], // 8 AM
          [62, 58, 52, 55, 41, 66, 64], // 11 AM
          [48, 45, 42, 46, 34, 61, 68], // 2 PM
          [64, 60, 55, 62, 44, 73, 82], // 5 PM
          [79, 71, 65, 74, 52, 85, 95], // 7 PM
          [83, 76, 70, 78, 56, 82, 91], // 9 PM
          [61, 55, 51, 57, 46, 59, 66], // 11 PM
        ],
        'Reels',
        'Carousels'
      ),
    },
  },
  {
    id: 'local-craft',
    label: 'Local Food & Craft',
    nicheDescriptor: 'Sample regional kitchen & artisan storytelling creator (Fictional demo data)',
    sampleFollowerBase: 2640,
    kpis: {
      '7d': {
        totalViews: 15890,
        viewsDelta: '+11.8% vs prior 7 days',
        contentReach: 11840,
        reachDelta: '+9.6% unique accounts',
        engagementRate: 5.9,
        engagementDelta: '+0.5 pts engagement lift',
        followerGrowth: 154,
        followerDelta: '+5.8% audience growth',
      },
      '30d': {
        totalViews: 59400,
        viewsDelta: '+14.2% vs prior 30 days',
        contentReach: 44120,
        reachDelta: '+12.4% unique accounts',
        engagementRate: 5.7,
        engagementDelta: '+0.4 pts engagement lift',
        followerGrowth: 580,
        followerDelta: '+28.1% audience growth',
      },
    },
    weeklySeries: {
      '7d': [
        { label: 'Mon', views: 1620, reach: 1210, engagementRate: 5.1 },
        { label: 'Tue', views: 1840, reach: 1390, engagementRate: 5.4 },
        { label: 'Wed', views: 2290, reach: 1710, engagementRate: 6.0 },
        { label: 'Thu', views: 1980, reach: 1490, engagementRate: 5.6 },
        { label: 'Fri', views: 2740, reach: 2040, engagementRate: 6.4 },
        { label: 'Sat', views: 3120, reach: 2310, engagementRate: 6.8 },
        { label: 'Sun', views: 2300, reach: 1690, engagementRate: 5.8 },
      ],
      '30d': [
        { label: 'Week 1', views: 12400, reach: 9180, engagementRate: 5.2 },
        { label: 'Week 2', views: 14650, reach: 10940, engagementRate: 5.6 },
        { label: 'Week 3', views: 16460, reach: 12160, engagementRate: 6.0 },
        { label: 'Week 4', views: 15890, reach: 11840, engagementRate: 5.9 },
      ],
    },
    reelComparisons: [
      {
        id: 'lc-1',
        title: 'Clay Pot Chai: 1-Minute Recipe',
        durationSec: 36,
        views: 5420,
        reach: 4110,
        engagementRate: 7.2,
        saves: 280,
        shares: 142,
        hookRetentionPct: 74,
        note: 'Natural ambient kitchen sound + crisp close-up pour kept early retention high.',
      },
      {
        id: 'lc-2',
        title: 'Behind the Scenes: Local Pottery Wheel',
        durationSec: 42,
        views: 4380,
        reach: 3290,
        engagementRate: 6.7,
        saves: 215,
        shares: 118,
        hookRetentionPct: 70,
        note: 'Storytelling voiceover celebrating local craft drove strong local shares.',
      },
      {
        id: 'lc-3',
        title: 'Spice Rack Organization Tips',
        durationSec: 33,
        views: 2890,
        reach: 2150,
        engagementRate: 5.4,
        saves: 130,
        shares: 42,
        hookRetentionPct: 60,
        note: 'Useful everyday tip with moderate shares.',
      },
      {
        id: 'lc-4',
        title: 'Quick Market Walk Montage',
        durationSec: 28,
        views: 1410,
        reach: 1080,
        engagementRate: 3.5,
        saves: 24,
        shares: 12,
        hookRetentionPct: 43,
        note: 'Music-only montage lacked context or narration, leading to fast swipe-away.',
      },
      {
        id: 'lc-5',
        title: 'Weekend Millet Breakfast Bowl',
        durationSec: 39,
        views: 3760,
        reach: 2840,
        engagementRate: 6.3,
        saves: 244,
        shares: 84,
        hookRetentionPct: 68,
        note: 'Simple 4-ingredient recipe format generated consistent saves.',
      },
    ],
    contentStats: [
      {
        id: 'ls-1',
        title: 'Clay Pot Chai: 1-Minute Recipe',
        format: 'Reels',
        publishedDate: 'Day 06',
        views: 5420,
        reach: 4110,
        engagementRate: 7.2,
        savesShares: 422,
        status: 'High Performer',
      },
      {
        id: 'ls-2',
        title: 'Behind the Scenes: Local Pottery Wheel',
        format: 'Reels',
        publishedDate: 'Day 05',
        views: 4380,
        reach: 3290,
        engagementRate: 6.7,
        savesShares: 333,
        status: 'High Performer',
      },
      {
        id: 'ls-3',
        title: 'Weekend Millet Breakfast Bowl',
        format: 'Reels',
        publishedDate: 'Day 03',
        views: 3760,
        reach: 2840,
        engagementRate: 6.3,
        savesShares: 328,
        status: 'Steady',
      },
      {
        id: 'ls-4',
        title: '4 Regional Spices & Storage Guide',
        format: 'Carousels',
        publishedDate: 'Day 04',
        views: 2540,
        reach: 1920,
        engagementRate: 5.8,
        savesShares: 185,
        status: 'Steady',
      },
      {
        id: 'ls-5',
        title: 'Artisan Profile: 20 Years of Handloom Craft',
        format: 'Long-Form',
        publishedDate: 'Day 02',
        views: 2180,
        reach: 1640,
        engagementRate: 5.5,
        savesShares: 121,
        status: 'Steady',
      },
      {
        id: 'ls-6',
        title: 'Quick Market Walk Montage',
        format: 'Reels',
        publishedDate: 'Day 01',
        views: 1410,
        reach: 1080,
        engagementRate: 3.5,
        savesShares: 36,
        status: 'Engagement Drop',
      },
    ],
    insights: [
      {
        id: 'li-1',
        category: 'High-Performing Content',
        headline: 'Sensory food & craft Reels with voice context lead shares',
        evidence: 'Clay Pot Chai and Pottery Wheel reached 7.0% average engagement.',
        action: 'Open craft videos with close-up motion and 1-sentence story captions.',
      },
      {
        id: 'li-2',
        category: 'Engagement Drop Detection',
        headline: 'Silent or music-only montage clips lose audience retention',
        evidence: 'Market Walk Montage fell to 3.5% engagement with 43% hook retention.',
        action: 'Add brief storytelling narration or ingredient callouts to every B-roll montage.',
      },
      {
        id: 'li-3',
        category: 'Content Comparison',
        headline: 'Named recipes outperform general lifestyle clips by 2.7x',
        evidence: 'Specific recipes averaged 4,590 views compared to 1,410 for open montages.',
        action: 'Lead titles with the exact dish or craft name viewers can try at home.',
      },
      {
        id: 'li-4',
        category: 'Improvement Opportunity',
        headline: 'Friday and Saturday evenings show strongest local discovery',
        evidence: 'Weekend uploads achieved 39% higher reach than Monday posts.',
        action: 'Publish signature recipe or artisan stories on Friday afternoons.',
      },
      {
        id: 'li-5',
        category: 'Practical Recommendation',
        headline: 'Pair video stories with Carousel ingredient/craft guides',
        evidence: 'Carousel spice guide maintained strong save intent across niche followers.',
        action: 'Follow every top Reel with a downloadable/saveable Carousel reference card.',
      },
    ],
    bestTimeHeatmap: {
      peakWindowLabel: 'Sat · 7 PM (Score 94 · +36% reach lift)',
      secondaryWindowLabel: 'Fri · 5 PM (Score 89)',
      actionSummary:
        'Food and local craft discovery climbs sharply Friday afternoon through Saturday evening when audiences plan weekend cooking and outings.',
      slots: buildHeatmapSlots(
        [
          [28, 30, 34, 32, 36, 48, 44], // 8 AM
          [42, 46, 51, 48, 56, 72, 68], // 11 AM
          [46, 49, 55, 52, 64, 76, 64], // 2 PM
          [54, 58, 66, 62, 89, 90, 71], // 5 PM
          [60, 64, 73, 68, 86, 94, 74], // 7 PM
          [52, 56, 64, 61, 78, 84, 62], // 9 PM
          [31, 34, 39, 36, 49, 54, 38], // 11 PM
        ],
        'Reels',
        'Carousels'
      ),
    },
  },
];

export interface WorkflowStep {
  stepNumber: string;
  id: string;
  title: string;
  summary: string;
  inputLabel: string;
  mechanismLabel: string;
  outcomeLabel: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    stepNumber: '01',
    id: 'data-collection',
    title: 'Data Collection',
    summary:
      'Brings together core post metrics—views, reach, likes, comments, saves, shares, and follower changes—into one clean structure.',
    inputLabel: 'Post-level views, reach, engagement, and format metadata',
    mechanismLabel: 'Standardized normalization across Reels, Carousels, and Long-Form',
    outcomeLabel: 'Eliminates manual spreadsheet juggling for small creators',
  },
  {
    stepNumber: '02',
    id: 'performance-analysis',
    title: 'Performance Analysis',
    summary:
      'Calculates engagement rates, reach efficiency, and weekly momentum shifts so raw counts become meaningful ratios.',
    inputLabel: 'Daily and weekly impressions alongside interaction totals',
    mechanismLabel: 'Ratio scoring (Engagement % and Save/Share velocity)',
    outcomeLabel: 'Highlights whether reach is converting into active interest',
  },
  {
    stepNumber: '03',
    id: 'content-comparison',
    title: 'Content Comparison',
    summary:
      'Evaluates Reels, Carousels, and long-form posts side by side to reveal which formats and topics resonate.',
    inputLabel: 'Multi-format posts grouped by topic and video length',
    mechanismLabel: 'Side-by-side benchmarking against channel baseline averages',
    outcomeLabel: 'Shows clearly why one Reel outperformed another',
  },
  {
    stepNumber: '04',
    id: 'insight-generation',
    title: 'Insight Generation',
    summary:
      'Flags standout winners, detects sudden engagement drops, and surfaces underused content opportunities.',
    inputLabel: 'Format benchmarks and early hook-retention patterns',
    mechanismLabel: 'Threshold checks for breakout lift and drop anomalies',
    outcomeLabel: 'Plain-language findings instead of overwhelming raw tables',
  },
  {
    stepNumber: '05',
    id: 'decision-support',
    title: 'Decision Support',
    summary:
      'Translates analytical findings into practical next steps—what to film next, ideal pacing, and posting cadence.',
    inputLabel: 'Validated content winners and audience response signals',
    mechanismLabel: 'Rule-based creative action prompts tailored to creator goals',
    outcomeLabel: 'Confident, repeatable publishing decisions without guesswork',
  },
];
