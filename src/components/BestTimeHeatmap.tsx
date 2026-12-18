import { useMemo, useState } from 'react';
import { Clock, Compass } from 'lucide-react';
import {
  BestTimeHeatmapConfig,
  HEATMAP_DAYS,
  HEATMAP_HOURS,
  HeatmapSlot,
} from '../data/demoAnalytics';

interface BestTimeHeatmapProps {
  profileId: string;
  profileLabel: string;
  config: BestTimeHeatmapConfig;
}

type HeatmapMetricMode = 'score' | 'lift';

function getCellColorClass(score: number, isActive: boolean): string {
  const ring = isActive ? 'ring-2 ring-white ring-offset-1 ring-offset-[#0B1122]' : '';
  if (score >= 85) {
    return `bg-[#7C3AED] text-white border-[#A78BFA]/60 ${ring}`;
  }
  if (score >= 70) {
    return `bg-[#2563EB] text-white border-[#60A5FA]/50 ${ring}`;
  }
  if (score >= 52) {
    return `bg-[#16285A] text-[#CBD5E1] border-[#3B82F6]/30 ${ring}`;
  }
  return `bg-[#0B132B] text-[#7B8AA6] border-white/10 ${ring}`;
}

function getTierLabel(score: number): 'Peak Window' | 'Strong' | 'Moderate' | 'Low' {
  if (score >= 85) return 'Peak Window';
  if (score >= 70) return 'Strong';
  if (score >= 52) return 'Moderate';
  return 'Low';
}

export default function BestTimeHeatmap({
  profileId,
  profileLabel,
  config,
}: BestTimeHeatmapProps) {
  const [metricMode, setMetricMode] = useState<HeatmapMetricMode>('score');
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<HeatmapSlot | null>(null);

  const slotMap = useMemo(() => {
    const map = new Map<string, HeatmapSlot>();
    config.slots.forEach((slot) => {
      map.set(`${slot.day}-${slot.hour}`, slot);
    });
    return map;
  }, [config.slots]);

  const topSlot = useMemo(() => {
    return config.slots.reduce((best, curr) =>
      curr.activityScore > best.activityScore ? curr : best
    );
  }, [config.slots]);

  const inspectedSlot = useMemo(() => {
    if (hoveredSlot) return hoveredSlot;
    if (selectedSlotKey && slotMap.has(selectedSlotKey)) {
      return slotMap.get(selectedSlotKey)!;
    }
    return topSlot;
  }, [hoveredSlot, selectedSlotKey, slotMap, topSlot]);

  return (
    <div
      key={`heatmap-${profileId}`}
      className="animate-fade-up mt-6 rounded-xl border border-white/10 bg-[#0B1122] p-6"
      style={{ animationDelay: '190ms' }}
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A78BFA]">
            <Clock className="h-4 w-4 shrink-0" />
            <span>Actionable Decision Support · Demonstration Data</span>
          </div>
          <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
            Best Time to Post — Weekly Hourly Heatmap
          </h3>
          <p className="mt-1 text-xs text-[#8D9BB9]">
            Hover or click any hour slot for <span className="text-[#CBD5E1]">{profileLabel}</span>{' '}
            to view audience activity, projected reach lift, and best format.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Scale Legend */}
          <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
            <span>Low</span>
            <span className="h-3 w-4 rounded-sm border border-white/10 bg-[#0B132B]" aria-hidden="true" />
            <span className="h-3 w-4 rounded-sm border border-[#3B82F6]/30 bg-[#16285A]" aria-hidden="true" />
            <span className="h-3 w-4 rounded-sm border border-[#60A5FA]/50 bg-[#2563EB]" aria-hidden="true" />
            <span className="h-3 w-4 rounded-sm border border-[#A78BFA]/60 bg-[#7C3AED]" aria-hidden="true" />
            <span className="text-white">Peak</span>
          </div>

          {/* Metric View Toggle */}
          <div
            role="group"
            aria-label="Heatmap display metric"
            className="flex items-center gap-1 rounded-lg bg-[#060914] p-1"
          >
            <button
              type="button"
              onClick={() => setMetricMode('score')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                metricMode === 'score'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#A9B6D3] hover:text-white'
              }`}
            >
              Activity Score
            </button>
            <button
              type="button"
              onClick={() => setMetricMode('lift')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                metricMode === 'lift'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#A9B6D3] hover:text-white'
              }`}
            >
              Reach Lift %
            </button>
          </div>
        </div>
      </div>

      {/* Heatmap Matrix + Side Decision Panel */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Matrix */}
        <div className="overflow-x-auto lg:col-span-8">
          <div className="min-w-[520px]">
            {/* Day Column Headers */}
            <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-1.5 pb-2 text-center text-xs font-medium text-[#94A3B8]">
              <div className="text-left text-[11px] text-[#64748B]">Hour</div>
              {HEATMAP_DAYS.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>

            {/* Hourly Rows */}
            <div className="space-y-1.5">
              {HEATMAP_HOURS.map((hour, hIdx) => (
                <div
                  key={hour}
                  className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] items-center gap-1.5"
                >
                  <div className="font-mono text-[11px] text-[#8D9BB9] tabular-nums">{hour}</div>
                  {HEATMAP_DAYS.map((day, dIdx) => {
                    const key = `${day}-${hour}`;
                    const slot = slotMap.get(key);
                    if (!slot) return null;
                    const isActive =
                      inspectedSlot.day === day && inspectedSlot.hour === hour;
                    const displayVal =
                      metricMode === 'score'
                        ? String(slot.activityScore)
                        : `${slot.reachLiftPct >= 0 ? '+' : ''}${slot.reachLiftPct}%`;
                    const verticalPos = hIdx < 3 ? 'top-full mt-2' : 'bottom-full mb-2';
                    const horizontalPos =
                      dIdx === 0
                        ? 'left-0'
                        : dIdx === HEATMAP_DAYS.length - 1
                          ? 'right-0'
                          : 'left-1/2 -translate-x-1/2';

                    return (
                      <div key={key} className="relative group">
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredSlot(slot)}
                          onMouseLeave={() => setHoveredSlot(null)}
                          onFocus={() => setHoveredSlot(slot)}
                          onBlur={() => setHoveredSlot(null)}
                          onClick={() => setSelectedSlotKey(key)}
                          aria-label={`${day} at ${hour}: Activity score ${slot.activityScore}, reach lift ${slot.reachLiftPct} percent, best format ${slot.recommendedFormat}`}
                          className={`flex h-9 w-full items-center justify-center rounded-md border font-mono text-xs font-medium tabular-nums transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${getCellColorClass(
                            slot.activityScore,
                            isActive
                          )}`}
                        >
                          {displayVal}
                        </button>

                        {/* Hover Floating Tooltip */}
                        <div
                          role="tooltip"
                          className={`pointer-events-none invisible absolute ${verticalPos} ${horizontalPos} z-30 w-48 rounded-lg border border-white/15 bg-[#070C1B]/95 p-2.5 text-left opacity-0 shadow-xl backdrop-blur-md transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-display font-semibold text-white">
                              {day} · {hour}
                            </span>
                            <span className="text-[11px] font-medium text-[#C4B5FD]">
                              {getTierLabel(slot.activityScore)}
                            </span>
                          </div>
                          <div className="mt-1.5 space-y-1 text-[11px] tabular-nums">
                            <div className="flex justify-between text-[#CBD5E1]">
                              <span>Activity Score</span>
                              <span className="font-mono text-white">{slot.activityScore}/100</span>
                            </div>
                            <div className="flex justify-between text-[#CBD5E1]">
                              <span>Reach Lift</span>
                              <span className="font-mono text-[#34D399]">
                                {slot.reachLiftPct >= 0 ? '+' : ''}
                                {slot.reachLiftPct}%
                              </span>
                            </div>
                            <div className="flex justify-between text-[#CBD5E1]">
                              <span>Best Format</span>
                              <span className="font-medium text-[#93C5FD]">
                                {slot.recommendedFormat}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Selected Window Diagnostic & Scheduling Guidance */}
        <div className="flex flex-col justify-between border-t border-white/10 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div>
            <p className="text-xs font-medium text-[#8D9BB9]">Inspected Posting Slot</p>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <p className="font-display text-xl font-bold text-white">
                {inspectedSlot.day} at {inspectedSlot.hour}
              </p>
              <span className="text-xs font-semibold text-[#C4B5FD]">
                {getTierLabel(inspectedSlot.activityScore)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 border-y border-white/10 py-3.5 tabular-nums">
              <div>
                <p className="text-[11px] text-[#8D9BB9]">Activity</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-white">
                  {inspectedSlot.activityScore}/100
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#8D9BB9]">Reach Lift</p>
                <p
                  className={`mt-0.5 font-mono text-sm font-semibold ${
                    inspectedSlot.reachLiftPct >= 0 ? 'text-[#34D399]' : 'text-[#FBBF24]'
                  }`}
                >
                  {inspectedSlot.reachLiftPct >= 0 ? '+' : ''}
                  {inspectedSlot.reachLiftPct}%
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#8D9BB9]">Format Fit</p>
                <p className="mt-0.5 text-sm font-semibold text-[#93C5FD]">
                  {inspectedSlot.recommendedFormat}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[#8D9BB9]">Top Window:</span>
                <span className="font-mono text-right text-white tabular-nums">
                  {config.peakWindowLabel}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[#8D9BB9]">Runner-Up:</span>
                <span className="font-mono text-right text-[#CBD5E1] tabular-nums">
                  {config.secondaryWindowLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA]">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>Scheduling Decision Takeaway</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
              {config.actionSummary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
