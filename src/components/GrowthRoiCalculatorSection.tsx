import { useMemo, useState } from 'react';
import { Calculator, Coins, Info, RotateCcw, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_PROFILES } from '../data/demoAnalytics';

interface GrowthRoiCalculatorSectionProps {
  selectedProfileId: string;
}

type CurrencyCode = 'INR' | 'USD';

interface GrowthPoint {
  month: string;
  baselineFollowers: number;
  optimizedFollowers: number;
  monthlyViews: number;
}

interface RoiChartPoint {
  label: string;
  baseline: number;
  optimized: number;
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

function formatCurrency(amount: number, currency: CurrencyCode): string {
  const rounded = Math.round(amount);
  const symbol = currency === 'INR' ? '₹' : '$';
  const sign = rounded < 0 ? '-' : '';
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US')}`;
}

function GrowthTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload?: GrowthPoint }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg border border-white/15 bg-[#070C1B]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="font-display text-xs font-semibold text-white">{label}</p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#93C5FD]">Optimized Followers</span>
          <span className="font-mono font-medium text-white">
            {formatNumber(pt.optimizedFollowers)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#94A3B8]">Current Pace</span>
          <span className="font-mono font-medium text-[#CBD5E1]">
            {formatNumber(pt.baselineFollowers)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-1">
          <span className="text-[#C4B5FD]">Est. Monthly Views</span>
          <span className="font-mono font-medium text-white">
            {formatNumber(pt.monthlyViews)}
          </span>
        </div>
      </div>
    </div>
  );
}

function RoiTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload?: RoiChartPoint }>;
  label?: string;
  currency: CurrencyCode;
}) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg border border-white/15 bg-[#070C1B]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="font-display text-xs font-semibold text-white">{label}</p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#94A3B8]">Baseline</span>
          <span className="font-mono font-medium text-[#CBD5E1]">
            {formatCurrency(pt.baseline, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#34D399]">With Optimization</span>
          <span className="font-mono font-medium text-white">
            {formatCurrency(pt.optimized, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function GrowthRoiCalculatorSection({
  selectedProfileId,
}: GrowthRoiCalculatorSectionProps) {
  const activeProfile = useMemo(
    () => DEMO_PROFILES.find((p) => p.id === selectedProfileId) ?? DEMO_PROFILES[0],
    [selectedProfileId]
  );

  // Growth Calculator state
  const [currentFollowers, setCurrentFollowers] = useState(4820);
  const [postsPerWeek, setPostsPerWeek] = useState(4);
  const [avgViewsPerPost, setAvgViewsPerPost] = useState(3500);
  const [conversionRatePct, setConversionRatePct] = useState(1.2);
  const [optimizationLiftPct, setOptimizationLiftPct] = useState(18);

  // ROI Calculator state
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [monthlyProductionCost, setMonthlyProductionCost] = useState(3500);
  const [monthlyHours, setMonthlyHours] = useState(32);
  const [revenuePer1kViews, setRevenuePer1kViews] = useState(140);
  const [roiReachLiftPct, setRoiReachLiftPct] = useState(22);

  const loadFromDemoProfile = () => {
    setCurrentFollowers(activeProfile.sampleFollowerBase);
    const avgWeeklyViews = activeProfile.kpis['7d'].totalViews / 4;
    setAvgViewsPerPost(Math.round(avgWeeklyViews / 100) * 100);
    setPostsPerWeek(4);
    setConversionRatePct(activeProfile.id === 'study-vlog' ? 1.4 : 1.1);
    setOptimizationLiftPct(18);
  };

  const resetDefaults = () => {
    setCurrentFollowers(4820);
    setPostsPerWeek(4);
    setAvgViewsPerPost(3500);
    setConversionRatePct(1.2);
    setOptimizationLiftPct(18);
    setCurrency('INR');
    setMonthlyProductionCost(3500);
    setMonthlyHours(32);
    setRevenuePer1kViews(140);
    setRoiReachLiftPct(22);
  };

  const handleCurrencyChange = (next: CurrencyCode) => {
    if (next === currency) return;
    if (next === 'USD') {
      setMonthlyProductionCost((v) => Math.max(10, Math.round(v / 80)));
      setRevenuePer1kViews((v) => Math.max(1, Math.round((v / 80) * 10) / 10));
    } else {
      setMonthlyProductionCost((v) => Math.round(v * 80));
      setRevenuePer1kViews((v) => Math.round(v * 80));
    }
    setCurrency(next);
  };

  // Growth projection calculations (Month 0 to Month 6)
  const growthProjection = useMemo(() => {
    const monthlyPosts = postsPerWeek * 4.3;
    const baseMonthlyViews = monthlyPosts * avgViewsPerPost;
    const baseNewFollowersPerMonth = baseMonthlyViews * (conversionRatePct / 100);

    const points: GrowthPoint[] = [];
    let baselineCum = currentFollowers;
    let optimizedCum = currentFollowers;

    for (let m = 0; m <= 6; m++) {
      const monthFactor = m === 0 ? 0 : Math.pow(1 + optimizationLiftPct / 100 / 3, m);
      const monthViews = m === 0 ? baseMonthlyViews : baseMonthlyViews * monthFactor;

      if (m > 0) {
        baselineCum += baseNewFollowersPerMonth;
        optimizedCum += monthViews * (conversionRatePct / 100);
      }

      points.push({
        month: m === 0 ? 'Now' : `Month ${m}`,
        baselineFollowers: Math.round(baselineCum),
        optimizedFollowers: Math.round(optimizedCum),
        monthlyViews: Math.round(monthViews),
      });
    }

    const sixMonthOptimized = points[6].optimizedFollowers;
    const sixMonthBaseline = points[6].baselineFollowers;
    const extraFollowersGain = sixMonthOptimized - sixMonthBaseline;
    const monthlyAvgAdded = Math.round((sixMonthOptimized - currentFollowers) / 6);

    return {
      points,
      baseMonthlyViews: Math.round(baseMonthlyViews),
      sixMonthOptimized,
      sixMonthBaseline,
      extraFollowersGain,
      monthlyAvgAdded,
    };
  }, [currentFollowers, postsPerWeek, avgViewsPerPost, conversionRatePct, optimizationLiftPct]);

  // ROI calculations
  const roiMetrics = useMemo(() => {
    const monthlyViewsThousands = growthProjection.baseMonthlyViews / 1000;
    const baselineRevenue = monthlyViewsThousands * revenuePer1kViews;
    const optimizedRevenue = baselineRevenue * (1 + roiReachLiftPct / 100);

    const baselineNet = baselineRevenue - monthlyProductionCost;
    const optimizedNet = optimizedRevenue - monthlyProductionCost;

    const safeCost = Math.max(1, monthlyProductionCost);
    const baselineRoiPct = Math.round((baselineNet / safeCost) * 100);
    const optimizedRoiPct = Math.round((optimizedNet / safeCost) * 100);

    const safeHours = Math.max(1, monthlyHours);
    const effectiveHourlyReturn = optimizedNet / safeHours;

    const chartData: RoiChartPoint[] = [
      {
        label: 'Prod. Cost',
        baseline: Math.round(monthlyProductionCost),
        optimized: Math.round(monthlyProductionCost),
      },
      {
        label: 'Est. Revenue',
        baseline: Math.round(baselineRevenue),
        optimized: Math.round(optimizedRevenue),
      },
      {
        label: 'Net Return',
        baseline: Math.round(baselineNet),
        optimized: Math.round(optimizedNet),
      },
    ];

    return {
      baselineRevenue,
      optimizedRevenue,
      baselineNet,
      optimizedNet,
      baselineRoiPct,
      optimizedRoiPct,
      effectiveHourlyReturn,
      chartData,
    };
  }, [
    growthProjection.baseMonthlyViews,
    monthlyProductionCost,
    monthlyHours,
    revenuePer1kViews,
    roiReachLiftPct,
  ]);

  return (
    <section id="calculators" className="border-b border-white/10 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#A78BFA]">
              Growth &amp; ROI Calculators
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Forecast audience growth and content return before you shoot.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={loadFromDemoProfile}
              className="rounded-lg border border-[#3B82F6]/40 bg-[#0E1733] px-3.5 py-2 text-xs font-medium text-[#93C5FD] hover:border-[#3B82F6] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Sync with {activeProfile.label}
            </button>
            <button
              type="button"
              onClick={resetDefaults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B1122] px-3.5 py-2 text-xs font-medium text-[#CBD5E1] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Scenario Disclaimer */}
        <div className="mt-4 flex items-center gap-2 text-xs text-[#8D9BB9]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
          <span>
            Interactive planning estimates based on your inputs—intended for creator scenario
            modeling, not guaranteed platform outcomes.
          </span>
        </div>

        {/* Two Calculators Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Calculator 1: Audience Growth Projector */}
          <div className="animate-fade-up flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1122] p-6">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#60A5FA]">
                  <TrendingUp className="h-4 w-4 shrink-0" />
                  <span>Audience Growth Calculator</span>
                </div>
                <span className="font-mono text-xs text-[#8D9BB9] tabular-nums">
                  6-Month Forecast
                </span>
              </div>

              {/* Inputs */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="calc-followers" className="text-[#CBD5E1]">
                      Current Followers
                    </label>
                    <span className="font-mono text-white tabular-nums">
                      {formatNumber(currentFollowers)}
                    </span>
                  </div>
                  <input
                    id="calc-followers"
                    type="range"
                    min={200}
                    max={50000}
                    step={100}
                    value={currentFollowers}
                    onChange={(e) => setCurrentFollowers(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="calc-posts" className="text-[#CBD5E1]">
                      Posts per Week
                    </label>
                    <span className="font-mono text-white tabular-nums">{postsPerWeek}/wk</span>
                  </div>
                  <input
                    id="calc-posts"
                    type="range"
                    min={1}
                    max={14}
                    step={1}
                    value={postsPerWeek}
                    onChange={(e) => setPostsPerWeek(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="calc-views" className="text-[#CBD5E1]">
                      Avg Views / Post
                    </label>
                    <span className="font-mono text-white tabular-nums">
                      {formatNumber(avgViewsPerPost)}
                    </span>
                  </div>
                  <input
                    id="calc-views"
                    type="range"
                    min={300}
                    max={25000}
                    step={100}
                    value={avgViewsPerPost}
                    onChange={(e) => setAvgViewsPerPost(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="calc-conv" className="text-[#CBD5E1]">
                      Viewer-to-Follower %
                    </label>
                    <span className="font-mono text-white tabular-nums">
                      {conversionRatePct.toFixed(1)}%
                    </span>
                  </div>
                  <input
                    id="calc-conv"
                    type="range"
                    min={0.2}
                    max={4.0}
                    step={0.1}
                    value={conversionRatePct}
                    onChange={(e) => setConversionRatePct(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#8B5CF6]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="calc-opt-lift" className="text-[#CBD5E1]">
                      Expected Reach Lift from Format &amp; Timing Optimization
                    </label>
                    <span className="font-mono text-[#34D399] tabular-nums">
                      +{optimizationLiftPct}%
                    </span>
                  </div>
                  <input
                    id="calc-opt-lift"
                    type="range"
                    min={0}
                    max={45}
                    step={1}
                    value={optimizationLiftPct}
                    onChange={(e) => setOptimizationLiftPct(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#8B5CF6]"
                  />
                </div>
              </div>

              {/* Output Summary Row */}
              <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/10 py-4 tabular-nums">
                <div>
                  <p className="text-[11px] text-[#8D9BB9]">6-Month Target</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-white">
                    {formatNumber(growthProjection.sixMonthOptimized)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8D9BB9]">Avg Monthly Gain</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#93C5FD]">
                    +{formatNumber(growthProjection.monthlyAvgAdded)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8D9BB9]">Optimization Bonus</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#34D399]">
                    +{formatNumber(growthProjection.extraFollowersGain)}
                  </p>
                </div>
              </div>

              {/* Recharts Growth Projection AreaChart */}
              <div className="mt-4 h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={growthProjection.points}
                    margin={{ top: 8, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="growthOptFill" x1="0" y1="0" x2="0" y2="1">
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
                      dataKey="month"
                      tick={{ fill: '#8D9BB9', fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    />
                    <YAxis
                      tickFormatter={(v: number) =>
                        v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
                      }
                      tick={{ fill: '#7B8AA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ stroke: 'rgba(147, 197, 253, 0.35)', strokeWidth: 1 }}
                      content={<GrowthTooltip />}
                    />
                    <Area
                      type="monotone"
                      dataKey="baselineFollowers"
                      stroke="#64748B"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="transparent"
                      isAnimationActive={true}
                      animationDuration={500}
                    />
                    <Area
                      type="monotone"
                      dataKey="optimizedFollowers"
                      stroke="#3B82F6"
                      strokeWidth={2.5}
                      fill="url(#growthOptFill)"
                      activeDot={{ r: 5, fill: '#3B82F6', stroke: '#0B1122', strokeWidth: 2 }}
                      isAnimationActive={true}
                      animationDuration={650}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Calculator 2: Content ROI Calculator */}
          <div
            className="animate-fade-up flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1122] p-6"
            style={{ animationDelay: '90ms' }}
          >
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#A78BFA]">
                  <Calculator className="h-4 w-4 shrink-0" />
                  <span>Content ROI Calculator</span>
                </div>

                {/* Currency Switcher */}
                <div
                  role="group"
                  aria-label="Select currency"
                  className="flex items-center gap-1 rounded-lg bg-[#060914] p-1"
                >
                  {(['INR', 'USD'] as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleCurrencyChange(code)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        currency === code
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-[#A9B6D3] hover:text-white'
                      }`}
                    >
                      {code === 'INR' ? '₹ INR' : '$ USD'}
                    </button>
                  ))}
                </div>
              </div>

              {/* ROI Inputs */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-cost" className="text-[#CBD5E1]">
                      Monthly Prod. Cost
                    </label>
                    <span className="font-mono text-white tabular-nums">
                      {formatCurrency(monthlyProductionCost, currency)}
                    </span>
                  </div>
                  <input
                    id="roi-cost"
                    type="range"
                    min={currency === 'INR' ? 500 : 10}
                    max={currency === 'INR' ? 25000 : 400}
                    step={currency === 'INR' ? 250 : 5}
                    value={monthlyProductionCost}
                    onChange={(e) => setMonthlyProductionCost(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#8B5CF6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-hours" className="text-[#CBD5E1]">
                      Creator Hours / Month
                    </label>
                    <span className="font-mono text-white tabular-nums">{monthlyHours} hrs</span>
                  </div>
                  <input
                    id="roi-hours"
                    type="range"
                    min={4}
                    max={120}
                    step={2}
                    value={monthlyHours}
                    onChange={(e) => setMonthlyHours(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#8B5CF6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-rpm" className="text-[#CBD5E1]">
                      Est. Value / 1K Views
                    </label>
                    <span className="font-mono text-white tabular-nums">
                      {formatCurrency(revenuePer1kViews, currency)}
                    </span>
                  </div>
                  <input
                    id="roi-rpm"
                    type="range"
                    min={currency === 'INR' ? 40 : 1}
                    max={currency === 'INR' ? 800 : 15}
                    step={currency === 'INR' ? 10 : 0.5}
                    value={revenuePer1kViews}
                    onChange={(e) => setRevenuePer1kViews(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-lift" className="text-[#CBD5E1]">
                      Insight Efficiency Lift
                    </label>
                    <span className="font-mono text-[#34D399] tabular-nums">
                      +{roiReachLiftPct}%
                    </span>
                  </div>
                  <input
                    id="roi-lift"
                    type="range"
                    min={0}
                    max={50}
                    step={1}
                    value={roiReachLiftPct}
                    onChange={(e) => setRoiReachLiftPct(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                  />
                </div>
              </div>

              {/* Monthly Views Linked Context */}
              <div className="mt-4 flex items-center justify-between text-xs text-[#8D9BB9] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Coins className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span>Linked to {formatNumber(growthProjection.baseMonthlyViews)} monthly views</span>
                </span>
                <span className="font-mono text-[#CBD5E1]">
                  Hourly value: {formatCurrency(roiMetrics.effectiveHourlyReturn, currency)}/hr
                </span>
              </div>

              {/* ROI Output Summary Row */}
              <div className="mt-4 grid grid-cols-3 gap-3 border-y border-white/10 py-4 tabular-nums">
                <div>
                  <p className="text-[11px] text-[#8D9BB9]">Optimized Revenue</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-white">
                    {formatCurrency(roiMetrics.optimizedRevenue, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8D9BB9]">Net Monthly Return</p>
                  <p
                    className={`mt-1 font-mono text-lg font-semibold ${
                      roiMetrics.optimizedNet >= 0 ? 'text-[#34D399]' : 'text-[#FBBF24]'
                    }`}
                  >
                    {formatCurrency(roiMetrics.optimizedNet, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8D9BB9]">Projected ROI</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#C4B5FD]">
                    {roiMetrics.optimizedRoiPct >= 0 ? '+' : ''}
                    {roiMetrics.optimizedRoiPct}%
                  </p>
                </div>
              </div>

              {/* Recharts ROI Comparison BarChart */}
              <div className="mt-4 h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={roiMetrics.chartData}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#8D9BB9', fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    />
                    <YAxis
                      tickFormatter={(v: number) =>
                        Math.abs(v) >= 1000
                          ? `${currency === 'INR' ? '₹' : '$'}${(v / 1000).toFixed(1)}k`
                          : `${currency === 'INR' ? '₹' : '$'}${v}`
                      }
                      tick={{ fill: '#7B8AA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                      content={<RoiTooltip currency={currency} />}
                    />
                    <Bar
                      dataKey="baseline"
                      name="Baseline"
                      fill="#334155"
                      radius={[4, 4, 0, 0]}
                      barSize={26}
                      isAnimationActive={true}
                      animationDuration={550}
                    />
                    <Bar
                      dataKey="optimized"
                      name="With Optimization"
                      fill="#7C3AED"
                      radius={[4, 4, 0, 0]}
                      barSize={26}
                      isAnimationActive={true}
                      animationDuration={700}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
