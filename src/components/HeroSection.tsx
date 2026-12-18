import { useState } from 'react';
import { ArrowRight, BarChart3 } from 'lucide-react';

export default function HeroSection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(37,99,235,0.14),_transparent_55%)]"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Core Proposition */}
          <div className="animate-fade-up flex flex-col justify-center lg:col-span-7">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white">
              Grow Smarter. Create Better.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B4C0DB] sm:text-lg">
              Track views, compare Reels, forecast growth, and calculate content ROI in one clean
              creator workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3B82F6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <span>Explore Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#calculators"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0E152B] px-5 py-3 text-sm font-medium text-[#E2E8F0] hover:border-[#8B5CF6]/50 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
              >
                <span>Growth &amp; ROI Calculators</span>
              </a>
            </div>
          </div>

          {/* Right Column: Editorial Studio Visual */}
          <div className="animate-fade-up lg:col-span-5" style={{ animationDelay: '100ms' }}>
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-white/10 bg-[#0D1428]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/creator_studio_workspace_1797515189585.jpg"
                  alt="Independent content creator editing video analytics at a quiet studio desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#0E1630] via-[#131C3A] to-[#1D163A] p-8 text-center">
                  <BarChart3 className="h-10 w-10 text-[#60A5FA]" />
                  <p className="mt-3 text-sm font-medium text-white">Creator Studio Workspace</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060914]/85 via-[#060914]/20 to-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
