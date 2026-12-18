import { useState } from 'react';
import { BarChart3, Compass, GitCompare, Layers, Users } from 'lucide-react';

export default function FeaturesSection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="features" className="border-b border-white/10 bg-[#080D1C] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#60A5FA]">Core Capabilities</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Designed around how independent creators actually plan and improve content.
          </h2>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Feature 1 (Wide Span) */}
          <div className="rounded-xl border border-white/10 bg-[#0B1122] p-7 lg:col-span-7">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#60A5FA]">
              <BarChart3 className="h-4 w-4" />
              <span>01. Unified Creator Analytics</span>
            </div>
            <h3 className="mt-3 font-display text-xl font-semibold text-white">
              Clear views, reach, engagement rate, and follower momentum in one frame
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#A9B6D3]">
              Instead of forcing creators to interpret disconnected native tabs, CREATORIQ places
              top-line reach and audience interaction side by side so growth quality is always
              visible alongside raw view volume.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#8D9BB9]">Primary Ratios</p>
                <p className="mt-1 text-sm font-medium text-white">Engagement &amp; Save Rate</p>
              </div>
              <div>
                <p className="text-xs text-[#8D9BB9]">Trend Granularity</p>
                <p className="mt-1 text-sm font-medium text-white">Daily &amp; 4-Week Windows</p>
              </div>
              <div>
                <p className="text-xs text-[#8D9BB9]">Readability</p>
                <p className="mt-1 text-sm font-medium text-white">Aligned Tabular Metrics</p>
              </div>
            </div>
          </div>

          {/* Editorial Photo Feature Card (Span 5) */}
          <div className="relative min-h-[260px] overflow-hidden rounded-xl border border-white/10 bg-[#0B1122] lg:col-span-5">
            {!imgFailed ? (
              <img
                src="/src/assets/images/creator_storyboarding_desk_1797515190681.jpg"
                alt="Creator storyboarding notebook and headphones on a dark studio desk"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E1B4B] p-6">
                <p className="text-sm font-medium text-[#CBD5E1]">
                  Storyboarding &amp; Creative Planning
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060914]/90 via-[#060914]/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="text-xs font-medium text-[#A78BFA]">Creative Workflow Alignment</p>
              <p className="mt-1 font-display text-base font-semibold text-white">
                Analytics that inform what you storyboard next—not just what happened last month.
              </p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="rounded-xl border border-white/10 bg-[#0B1122] p-6 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#A78BFA]">
              <Layers className="h-4 w-4" />
              <span>02. Performance Tracking</span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold text-white">
              Early Drop &amp; Breakout Detection
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A9B6D3]">
              Track weekly fluctuations so emerging creators spot when engagement dips below their
              channel baseline before repeating underperforming formats.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="rounded-xl border border-white/10 bg-[#0B1122] p-6 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#60A5FA]">
              <GitCompare className="h-4 w-4" />
              <span>03. Content Comparison</span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold text-white">
              Format &amp; Reel Benchmarking
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A9B6D3]">
              Compare short-form Reels, educational Carousels, and long-form videos by duration,
              3-second hook retention, and bookmark intent.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="rounded-xl border border-white/10 bg-[#0B1122] p-6 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
              <Users className="h-4 w-4" />
              <span>04. Audience &amp; Decision Support</span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold text-white">
              Actionable Next-Step Prompts
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A9B6D3]">
              Pairs audience response signals (saves, shares, hook retention) with clear, jargon-free
              recommendations on pacing, topics, and upload timing.
            </p>
          </div>
        </div>

        {/* Decision Support Highlight Bar */}
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0B1122] p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#60A5FA]" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                05. Decision Support Built for Solo Creators
              </h3>
              <p className="mt-1 text-sm text-[#A9B6D3]">
                Every chart in CREATORIQ connects back to a human-readable recommendation so creators
                with limited hours know where to focus their next shoot.
              </p>
            </div>
          </div>
          <a
            href="#insights"
            className="rounded-lg border border-white/15 bg-[#060914] px-4 py-2 text-xs font-semibold text-white hover:border-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
          >
            View Sample Insights
          </a>
        </div>
      </div>
    </section>
  );
}
