import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react';
import { DemoCreatorProfile } from '../data/demoAnalytics';

interface CreatorGoalTrackerProps {
  profile: DemoCreatorProfile;
}

interface GoalTargets {
  followerGoal: number;
  engagementGoal: number;
}

const DEFAULT_GOALS_BY_PROFILE: Record<string, GoalTargets> = {
  'tech-explainer': { followerGoal: 1000, engagementGoal: 6.5 },
  'study-vlog': { followerGoal: 800, engagementGoal: 7.5 },
  'local-craft': { followerGoal: 700, engagementGoal: 6.2 },
};

const STORAGE_KEY = 'creatoriq_monthly_goals_v1';

function loadSavedGoals(): Record<string, GoalTargets> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, GoalTargets>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getGoalStatus(progressPct: number) {
  if (progressPct >= 100) {
    return {
      label: 'Milestone Reached',
      colorClass: 'text-[#34D399]',
      icon: CheckCircle2,
    };
  }
  if (progressPct >= 75) {
    return {
      label: 'On Track',
      colorClass: 'text-[#93C5FD]',
      icon: TrendingUp,
    };
  }
  return {
    label: 'Needs Push',
    colorClass: 'text-[#FBBF24]',
    icon: AlertCircle,
  };
}

export default function CreatorGoalTracker({ profile }: CreatorGoalTrackerProps) {
  const defaultTargets = DEFAULT_GOALS_BY_PROFILE[profile.id] ?? {
    followerGoal: 1000,
    engagementGoal: 6.5,
  };

  const [savedGoalsMap, setSavedGoalsMap] = useState<Record<string, GoalTargets>>(() =>
    loadSavedGoals()
  );

  const currentTargets = savedGoalsMap[profile.id] ?? defaultTargets;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedGoalsMap));
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, [savedGoalsMap]);

  const updateTarget = (field: keyof GoalTargets, value: number) => {
    const clamped =
      field === 'followerGoal'
        ? Math.max(50, Math.min(25000, Math.round(value)))
        : Math.max(1.0, Math.min(20.0, Math.round(value * 10) / 10));

    setSavedGoalsMap((prev) => ({
      ...prev,
      [profile.id]: {
        ...(prev[profile.id] ?? defaultTargets),
        [field]: clamped,
      },
    }));
  };

  const applyPreset = (multiplier: number, engagementOffset: number) => {
    setSavedGoalsMap((prev) => ({
      ...prev,
      [profile.id]: {
        followerGoal: Math.round((defaultTargets.followerGoal * multiplier) / 50) * 50,
        engagementGoal:
          Math.round((defaultTargets.engagementGoal + engagementOffset) * 10) / 10,
      },
    }));
  };

  const handleReset = () => {
    setSavedGoalsMap((prev) => {
      const next = { ...prev };
      delete next[profile.id];
      return next;
    });
  };

  const actualFollowers = profile.kpis['30d'].followerGrowth;
  const actualEngagement = profile.kpis['30d'].engagementRate;

  const followerPct = Math.min(
    100,
    Math.round((actualFollowers / Math.max(1, currentTargets.followerGoal)) * 100)
  );
  const engagementPct = Math.min(
    100,
    Math.round((actualEngagement / Math.max(0.1, currentTargets.engagementGoal)) * 100)
  );

  const followerStatus = getGoalStatus(followerPct);
  const engagementStatus = getGoalStatus(engagementPct);
  const FollowerIcon = followerStatus.icon;
  const EngagementIcon = engagementStatus.icon;

  const followerGap = currentTargets.followerGoal - actualFollowers;
  const engagementGap =
    Math.round((currentTargets.engagementGoal - actualEngagement) * 10) / 10;
  const weeklyPaceNeeded = Math.ceil(currentTargets.followerGoal / 4);

  return (
    <div
      key={`goals-${profile.id}`}
      className="animate-fade-up mt-6 rounded-xl border border-white/10 bg-[#0B1122] p-6"
      style={{ animationDelay: '205ms' }}
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#60A5FA]">
            <Target className="h-4 w-4 shrink-0" />
            <span>Monthly Milestone Planning · 30-Day Demonstration Data</span>
          </div>
          <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
            Creator Goal Tracker
          </h3>
          <p className="mt-1 text-xs text-[#8D9BB9]">
            Set monthly follower growth and engagement rate targets for{' '}
            <span className="text-[#CBD5E1]">{profile.label}</span> and track milestone progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#8D9BB9]">Presets:</span>
          <div
            role="group"
            aria-label="Goal difficulty presets"
            className="flex items-center gap-1 rounded-lg bg-[#060914] p-1"
          >
            <button
              type="button"
              onClick={() => applyPreset(0.85, -0.5)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#A9B6D3] hover:bg-white/5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Steady
            </button>
            <button
              type="button"
              onClick={() => applyPreset(1, 0)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#A9B6D3] hover:bg-white/5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Balanced
            </button>
            <button
              type="button"
              onClick={() => applyPreset(1.35, 0.8)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#A9B6D3] hover:bg-white/5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Ambitious
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            title="Reset milestones to profile defaults"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#060914] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Two Milestone Columns Separated by Hairline Divider */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        {/* Milestone 1: Monthly Follower Growth */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`follower-goal-${profile.id}`}
                className="font-display text-base font-semibold text-white"
              >
                Monthly Follower Growth Goal
              </label>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${followerStatus.colorClass}`}
              >
                <FollowerIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{followerStatus.label}</span>
              </span>
            </div>

            {/* Actual vs Target + Input */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#8D9BB9]">30-Day Sample Progress</p>
                <p className="mt-1 font-mono text-2xl font-medium text-white tabular-nums">
                  +{actualFollowers.toLocaleString('en-IN')}{' '}
                  <span className="text-sm font-normal text-[#8D9BB9]">
                    / +{currentTargets.followerGoal.toLocaleString('en-IN')} followers
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8D9BB9]">Target:</span>
                <input
                  id={`follower-goal-${profile.id}`}
                  type="number"
                  min={50}
                  max={25000}
                  step={50}
                  value={currentTargets.followerGoal}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) updateTarget('followerGoal', val);
                  }}
                  className="w-24 rounded-lg border border-white/15 bg-[#060914] px-2.5 py-1.5 text-right font-mono text-xs text-white tabular-nums focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {/* Slider Control */}
            <input
              type="range"
              aria-label="Adjust monthly follower growth milestone"
              min={200}
              max={2500}
              step={50}
              value={Math.min(2500, Math.max(200, currentTargets.followerGoal))}
              onChange={(e) => updateTarget('followerGoal', Number(e.target.value))}
              className="mt-4 h-1.5 w-full cursor-pointer accent-[#3B82F6]"
            />

            {/* Visual Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#94A3B8]">Completion</span>
                <span className="font-mono font-semibold text-white">{followerPct}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={followerPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Monthly follower growth milestone progress"
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] transition-[width] duration-300 ease-out"
                  style={{ width: `${followerPct}%` }}
                />
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-white/10 pt-3 text-xs text-[#A9B6D3] tabular-nums">
            {followerGap <= 0
              ? `Target achieved (+${Math.abs(followerGap).toLocaleString('en-IN')} followers above milestone).`
              : `${followerGap.toLocaleString('en-IN')} followers remaining · Requires ~${weeklyPaceNeeded.toLocaleString('en-IN')} new followers/week to hit this target.`}
          </p>
        </div>

        {/* Milestone 2: Monthly Engagement Rate */}
        <div className="flex flex-col justify-between border-t border-white/10 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`engagement-goal-${profile.id}`}
                className="font-display text-base font-semibold text-white"
              >
                Monthly Engagement Rate Goal
              </label>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${engagementStatus.colorClass}`}
              >
                <EngagementIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{engagementStatus.label}</span>
              </span>
            </div>

            {/* Actual vs Target + Input */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#8D9BB9]">30-Day Sample Average</p>
                <p className="mt-1 font-mono text-2xl font-medium text-white tabular-nums">
                  {actualEngagement.toFixed(1)}%{' '}
                  <span className="text-sm font-normal text-[#8D9BB9]">
                    / {currentTargets.engagementGoal.toFixed(1)}% target
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8D9BB9]">Target %:</span>
                <input
                  id={`engagement-goal-${profile.id}`}
                  type="number"
                  min={1}
                  max={20}
                  step={0.1}
                  value={currentTargets.engagementGoal}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) updateTarget('engagementGoal', val);
                  }}
                  className="w-24 rounded-lg border border-white/15 bg-[#060914] px-2.5 py-1.5 text-right font-mono text-xs text-white tabular-nums focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>
            </div>

            {/* Slider Control */}
            <input
              type="range"
              aria-label="Adjust monthly engagement rate milestone"
              min={2}
              max={12}
              step={0.1}
              value={Math.min(12, Math.max(2, currentTargets.engagementGoal))}
              onChange={(e) => updateTarget('engagementGoal', Number(e.target.value))}
              className="mt-4 h-1.5 w-full cursor-pointer accent-[#8B5CF6]"
            />

            {/* Visual Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#94A3B8]">Completion</span>
                <span className="font-mono font-semibold text-white">{engagementPct}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={engagementPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Monthly engagement rate milestone progress"
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] transition-[width] duration-300 ease-out"
                  style={{ width: `${engagementPct}%` }}
                />
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-white/10 pt-3 text-xs text-[#A9B6D3] tabular-nums">
            {engagementGap <= 0
              ? `Engagement benchmark exceeded by +${Math.abs(engagementGap).toFixed(1)} percentage points.`
              : `+${engagementGap.toFixed(1)} percentage points needed · Focus on high-save formats during peak heatmap windows.`}
          </p>
        </div>
      </div>
    </div>
  );
}
