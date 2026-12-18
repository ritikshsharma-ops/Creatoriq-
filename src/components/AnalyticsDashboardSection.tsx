import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Info,
  MinusCircle,
  Search,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ContentFormat,
  DEMO_PROFILES,
  DemoCreatorProfile,
  PerformanceStatus,
  ReelComparisonItem,
  TimeframeKey,
  WeeklyPoint,
} from '../data/demoAnalytics';
import BestTimeHeatmap from './BestTimeHeatmap';
import CreatorGoalTracker from './CreatorGoalTracker';

interface AnalyticsDashboardSectionProps {
  selectedProfileId: string;
  onSelectProfileId: (id: string) => void;
}

type SortField = 'views' | 'reach' | 'engagementRate';
type ReelMetricMode = 'views' | 'engagement';

function formatCompact(n: number): string {
  return n.toLocaleString('en-IN');
}

function formatAxisTick(val: number): string {
  if (val >= 1000) {
    return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
  }
  return String(val);
}

function shortenTitle(title: string, maxLen = 20): string {
  return title.length > maxLen ? `${title.slice(0, maxLen - 1)}…` : title;
}

function StatusLabel({ status }: { status: PerformanceStatus }) {
  if (status === 'High Performer') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>High Performer</span>
      </span>
    );
  }
  if (status === 'Engagement Drop') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FBBF24] whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>Engagement Drop</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93C5FD] whitespace-nowrap">
      <MinusCircle className="h-3.5 w-3.5 shrink-0" />
      <span>Steady</span>
    </span>
  );
}

interface WeeklyTooltipPayloadItem {
  payload?: WeeklyPoint;
}

function WeeklyChartTooltip({
  active,
  payload,
  label,
  showReach,
}: {
  active?: boolean;
  payload?: WeeklyTooltipPayloadItem[];
  label?: string;
  showReach: boolean;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-white/15 bg-[#070C1B]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="font-display text-xs font-semibold text-white">{label}</p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#93C5FD]">Views</span>
          <span className="font-mono font-medium text-white">{formatCompact(point.views)}</span>
        </div>
        {showReach && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#C4B5FD]">Reach</span>
            <span className="font-mono font-medium text-white">{formatCompact(point.reach)}</span>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-1">
          <span className="text-[#34D399]">Engagement</span>
          <span className="font-mono font-medium text-white">
            {point.engagementRate.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}

interface ReelChartDatum extends ReelComparisonItem {
  shortTitle: string;
}

interface ReelTooltipPayloadItem {
  payload?: ReelChartDatum;
}

function ReelChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReelTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }
  const reel = payload[0].payload;
  return (
    <div className="max-w-[240px] rounded-lg border border-white/15 bg-[#070C1B]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="font-display text-xs font-semibold leading-snug text-white">{reel.title}</p>
      <div className="mt-2 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#93C5FD]">Views</span>
          <span className="font-mono font-medium text-white">{formatCompact(reel.views)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#C4B5FD]">Reach</span>
          <span className="font-mono font-medium text-white">{formatCompact(reel.reach)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#34D399]">Engagement</span>
          <span className="font-mono font-medium text-white">
            {reel.engagementRate.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-1">
          <span className="text-[#94A3B8]">3s Hook Retention</span>
          <span className="font-mono font-medium text-white">{reel.hookRetentionPct}%</span>
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsDashboardSection({
  selectedProfileId,
  onSelectProfileId,
}: AnalyticsDashboardSectionProps) {
  const [timeframe, setTimeframe] = useState<TimeframeKey>('7d');
  const [formatFilter, setFormatFilter] = useState<ContentFormat>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('views');
  const [selectedReelId, setSelectedReelId] = useState<string | null>(null);
  const [showReachSeries, setShowReachSeries] = useState(true);
  const [reelMetricMode, setReelMetricMode] = useState<ReelMetricMode>('views');

  const profile: DemoCreatorProfile = useMemo(
    () => DEMO_PROFILES.find((p) => p.id === selectedProfileId) ?? DEMO_PROFILES[0],
    [selectedProfileId]
  );

  const kpi = profile.kpis[timeframe];
  const weeklyData = profile.weeklySeries[timeframe];

  const reelChartData: ReelChartDatum[] = useMemo(
    () =>
      profile.reelComparisons.map((item) => ({
        ...item,
        shortTitle: shortenTitle(item.title, 19),
      })),
    [profile.reelComparisons]
  );

  const activeReel = useMemo(() => {
    const found = profile.reelComparisons.find((r) => r.id === selectedReelId);
    return found ?? profile.reelComparisons[0];
  }, [profile, selectedReelId]);

  const filteredStats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return profile.contentStats
      .filter((row) => (formatFilter === 'All' ? true : row.format === formatFilter))
      .filter((row) => (q ? row.title.toLowerCase().includes(q) : true))
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [profile.contentStats, formatFilter, searchQuery, sortBy]);

  const transitionKey = `${profile.id}-${timeframe}`;

  return (
    <section id="dashboard" className="border-b border-white/10 bg-[#080D1C] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Heading + Explicit Demonstration Data Disclosure */}
        <div className="animate-fade-up flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#60A5FA]">
              Interactive Sample Analytics Dashboard
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Explore how CREATORIQ turns creator metrics into clear decisions.
            </h2>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-[#3B82F6]/30 bg-[#0E1733] px-4 py-3 text-xs text-[#CBD5E1] lg:max-w-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
            <p className="leading-relaxed">
              <span className="font-semibold text-white">Demonstration Data:</span> All figures
              below represent fictional sample creator profiles built for interactive walkthroughs.
            </p>
          </div>
        </div>

        {/* Workspace Controls: Sample Profile Switcher + Timeframe */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0B1122] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-medium text-[#8D9BB9]">Sample Profile:</span>
            <div
              role="group"
              aria-label="Sample creator profile switcher"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-[#060914] p-1"
            >
              {DEMO_PROFILES.map((p) => {
                const selected = p.id === profile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProfileId(p.id);
                      setSelectedReelId(null);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      selected
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#A9B6D3] hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#8D9BB9]">Period:</span>
            <div
              role="group"
              aria-label="Timeframe toggle"
              className="flex items-center gap-1 rounded-lg bg-[#060914] p-1"
            >
              {(['7d', '30d'] as TimeframeKey[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    timeframe === tf
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-[#A9B6D3] hover:text-white'
                  }`}
                >
                  {tf === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Profile Descriptor */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#8D9BB9]">
          <span>{profile.nicheDescriptor}</span>
          <span className="font-mono tabular-nums">
            Sample baseline audience: {formatCompact(profile.sampleFollowerBase)} followers
          </span>
        </div>

        {/* 4 KPI Summary Cards with Staggered Entrance */}
        <div
          key={`kpis-${transitionKey}`}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div
            className="animate-fade-up rounded-xl border border-white/10 bg-[#0B1122] p-5 transition-colors duration-150 hover:border-white/20"
            style={{ animationDelay: '0ms' }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
              <span>Total Views</span>
              <Eye className="h-4 w-4 text-[#60A5FA]" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-white tabular-nums">
              {formatCompact(kpi.totalViews)}
            </p>
            <p className="mt-1.5 text-xs text-[#34D399] tabular-nums">{kpi.viewsDelta}</p>
          </div>

          <div
            className="animate-fade-up rounded-xl border border-white/10 bg-[#0B1122] p-5 transition-colors duration-150 hover:border-white/20"
            style={{ animationDelay: '60ms' }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
              <span>Content Reach</span>
              <Users className="h-4 w-4 text-[#A78BFA]" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-white tabular-nums">
              {formatCompact(kpi.contentReach)}
            </p>
            <p className="mt-1.5 text-xs text-[#A5B4FC] tabular-nums">{kpi.reachDelta}</p>
          </div>

          <div
            className="animate-fade-up rounded-xl border border-white/10 bg-[#0B1122] p-5 transition-colors duration-150 hover:border-white/20"
            style={{ animationDelay: '120ms' }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
              <span>Engagement Rate</span>
              <TrendingUp className="h-4 w-4 text-[#60A5FA]" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-white tabular-nums">
              {kpi.engagementRate.toFixed(1)}%
            </p>
            <p className="mt-1.5 text-xs text-[#34D399] tabular-nums">{kpi.engagementDelta}</p>
          </div>

          <div
            className="animate-fade-up rounded-xl border border-white/10 bg-[#0B1122] p-5 transition-colors duration-150 hover:border-white/20"
            style={{ animationDelay: '180ms' }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
              <span>Follower Growth</span>
              <UserPlus className="h-4 w-4 text-[#A78BFA]" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-white tabular-nums">
              +{formatCompact(kpi.followerGrowth)}
            </p>
            <p className="mt-1.5 text-xs text-[#93C5FD] tabular-nums">{kpi.followerDelta}</p>
          </div>
        </div>

        {/* Recharts Grid: Weekly Performance Chart + Reel Comparison Chart */}
        <div
          key={`charts-${transitionKey}`}
          className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Weekly Performance Chart (Recharts ComposedChart) */}
          <div
            className="animate-fade-up rounded-xl border border-white/10 bg-[#0B1122] p-6 lg:col-span-7"
            style={{ animationDelay: '100ms' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {timeframe === '7d' ? 'Weekly Performance Trend' : '4-Week Performance Trend'}
                </h3>
                <p className="mt-1 text-xs text-[#8D9BB9]">
                  Hover over chart points to inspect Views, Reach, and Engagement Rate
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReachSeries((prev) => !prev)}
                className="rounded-md border border-white/15 bg-[#060914] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                {showReachSeries ? 'Hide Reach Line' : 'Show Reach Line'}
              </button>
            </div>

            {/* Chart Series Key */}
            <div className="mt-4 flex flex-wrap items-center gap-5 border-y border-white/10 py-2.5 text-xs text-[#A9B6D3]">
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-4 bg-[#3B82F6]" aria-hidden="true" />
                <span>Views</span>
              </span>
              {showReachSeries && (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-0.5 w-4 border-t-2 border-dashed border-[#8B5CF6]"
                    aria-hidden="true"
                  />
                  <span>Reach</span>
                </span>
              )}
            </div>

            <div className="mt-4 h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={weeklyData}
                  margin={{ top: 12, right: 12, left: -10, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="creatorIqViewsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.34} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.07)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#7B8AA6"
                    tick={{ fill: '#8D9BB9', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <YAxis
                    stroke="#7B8AA6"
                    tickFormatter={formatAxisTick}
                    tick={{ fill: '#7B8AA6', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ stroke: 'rgba(147, 197, 253, 0.35)', strokeWidth: 1 }}
                    content={<WeeklyChartTooltip showReach={showReachSeries} />}
                  />
                  <Area
                    type="monotone"
                    dataKey="views"
                    name="Views"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fill="url(#creatorIqViewsFill)"
                    activeDot={{ r: 5, fill: '#3B82F6', stroke: '#0B1122', strokeWidth: 2 }}
                    isAnimationActive={true}
                    animationDuration={650}
                    animationEasing="ease-out"
                  />
                  {showReachSeries && (
                    <Line
                      type="monotone"
                      dataKey="reach"
                      name="Reach"
                      stroke="#8B5CF6"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={{ r: 3, fill: '#8B5CF6', stroke: '#0B1122', strokeWidth: 1.5 }}
                      activeDot={{ r: 5, fill: '#A78BFA', stroke: '#0B1122', strokeWidth: 2 }}
                      isAnimationActive={true}
                      animationDuration={750}
                      animationEasing="ease-out"
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Reel Comparison Chart (Recharts BarChart) */}
          <div
            className="animate-fade-up flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1122] p-6 lg:col-span-5"
            style={{ animationDelay: '160ms' }}
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Reel Comparison Chart
                  </h3>
                  <p className="mt-1 text-xs text-[#8D9BB9]">
                    Hover for breakdown or click any bar to inspect details
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Reel chart metric"
                  className="flex items-center gap-1 rounded-lg bg-[#060914] p-1"
                >
                  <button
                    type="button"
                    onClick={() => setReelMetricMode('views')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      reelMetricMode === 'views'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#A9B6D3] hover:text-white'
                    }`}
                  >
                    Views
                  </button>
                  <button
                    type="button"
                    onClick={() => setReelMetricMode('engagement')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      reelMetricMode === 'engagement'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[#A9B6D3] hover:text-white'
                    }`}
                  >
                    Engagement %
                  </button>
                </div>
              </div>

              <div className="mt-4 h-[215px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={reelChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tickFormatter={
                        reelMetricMode === 'views' ? formatAxisTick : (v: number) => `${v}%`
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
                      content={<ReelChartTooltip />}
                    />
                    <Bar
                      dataKey={reelMetricMode === 'views' ? 'views' : 'engagementRate'}
                      radius={[0, 5, 5, 0]}
                      barSize={20}
                      isAnimationActive={true}
                      animationDuration={650}
                      animationEasing="ease-out"
                      className="cursor-pointer"
                      onClick={(entry) => {
                        const datum = entry as unknown as { id?: string };
                        if (datum && datum.id) {
                          setSelectedReelId(datum.id);
                        }
                      }}
                    >
                      {reelChartData.map((entry) => {
                        const isSelected = entry.id === activeReel.id;
                        const fillColor =
                          reelMetricMode === 'views'
                            ? isSelected
                              ? '#3B82F6'
                              : '#1D4ED8'
                            : isSelected
                              ? '#8B5CF6'
                              : '#6D28D9';
                        return <Cell key={entry.id} fill={fillColor} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Selected Reel Diagnostic Summary */}
            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">{activeReel.title}</span>
                <span className="font-mono text-[#A78BFA] tabular-nums">
                  {activeReel.durationSec}s · {activeReel.hookRetentionPct}% hook · {activeReel.saves}{' '}
                  saves · {activeReel.shares} shares
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A9B6D3]">{activeReel.note}</p>
            </div>
          </div>
        </div>

        {/* Weekly Best Time to Post Hourly Heatmap */}
        <BestTimeHeatmap
          profileId={profile.id}
          profileLabel={profile.label}
          config={profile.bestTimeHeatmap}
        />

        {/* Monthly Creator Goal Tracker */}
        <CreatorGoalTracker profile={profile} />

        {/* Content Performance Statistics Table */}
        <div
          className="animate-fade-up mt-6 rounded-xl border border-white/10 bg-[#0B1122] p-6"
          style={{ animationDelay: '220ms' }}
        >
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Content Performance Statistics
              </h3>
              <p className="mt-1 text-xs text-[#8D9BB9]">
                Filter by format or sort metrics to pinpoint high performers and engagement drops
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Format Filter */}
              <div
                role="group"
                aria-label="Filter by content format"
                className="flex items-center gap-1 rounded-lg bg-[#060914] p-1"
              >
                {(['All', 'Reels', 'Carousels', 'Long-Form'] as ContentFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormatFilter(fmt)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      formatFilter === fmt
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#A9B6D3] hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search post title..."
                  aria-label="Search demonstration posts"
                  className="w-44 rounded-lg border border-white/10 bg-[#060914] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              {/* Sort */}
              <select
                aria-label="Sort content statistics"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortField)}
                className="rounded-lg border border-white/10 bg-[#060914] px-3 py-1.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="views">Sort: Views</option>
                <option value="reach">Sort: Reach</option>
                <option value="engagementRate">Sort: Engagement %</option>
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            {filteredStats.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-white">
                  No demonstration posts match your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFormatFilter('All');
                    setSearchQuery('');
                  }}
                  className="mt-3 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#93C5FD] hover:bg-white/5"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-[#8D9BB9]">
                    <th className="py-3 pr-4">Content Title</th>
                    <th className="px-3 py-3">Format</th>
                    <th className="px-3 py-3">Window</th>
                    <th className="px-3 py-3 text-right">Views</th>
                    <th className="px-3 py-3 text-right">Reach</th>
                    <th className="px-3 py-3 text-right">Engagement</th>
                    <th className="px-3 py-3 text-right">Saves + Shares</th>
                    <th className="pl-3 py-3">Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredStats.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4 font-medium text-white">{row.title}</td>
                      <td className="px-3 py-3.5 text-xs text-[#A9B6D3]">{row.format}</td>
                      <td className="px-3 py-3.5 font-mono text-xs text-[#8D9BB9] tabular-nums">
                        {row.publishedDate}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-xs text-white tabular-nums">
                        {formatCompact(row.views)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-xs text-[#CBD5E1] tabular-nums">
                        {formatCompact(row.reach)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-xs text-[#93C5FD] tabular-nums">
                        {row.engagementRate.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-xs text-[#CBD5E1] tabular-nums">
                        {formatCompact(row.savesShares)}
                      </td>
                      <td className="pl-3 py-3.5">
                        <StatusLabel status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
