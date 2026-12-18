import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Compass,
  GitCompare,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { CreatorInsightItem, DEMO_PROFILES } from '../data/demoAnalytics';

interface InsightsSectionProps {
  selectedProfileId: string;
}

function InsightIcon({ category }: { category: CreatorInsightItem['category'] }) {
  switch (category) {
    case 'High-Performing Content':
      return <TrendingUp className="h-4 w-4 text-[#34D399]" />;
    case 'Engagement Drop Detection':
      return <AlertTriangle className="h-4 w-4 text-[#FBBF24]" />;
    case 'Content Comparison':
      return <GitCompare className="h-4 w-4 text-[#60A5FA]" />;
    case 'Improvement Opportunity':
      return <ArrowUpRight className="h-4 w-4 text-[#A78BFA]" />;
    case 'Practical Recommendation':
      return <Compass className="h-4 w-4 text-[#93C5FD]" />;
    default:
      return <Sparkles className="h-4 w-4 text-[#60A5FA]" />;
  }
}

export default function InsightsSection({ selectedProfileId }: InsightsSectionProps) {
  const profile = useMemo(
    () => DEMO_PROFILES.find((p) => p.id === selectedProfileId) ?? DEMO_PROFILES[0],
    [selectedProfileId]
  );

  return (
    <section id="insights" className="border-b border-white/10 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#A78BFA]">
              Insights &amp; Recommendations
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              From dashboard metrics to practical creator decisions.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#B4C0DB]">
              Every insight below updates dynamically for the{' '}
              <span className="font-semibold text-white">{profile.label}</span> demonstration
              profile, pairing observed evidence with a concrete next step.
            </p>
          </div>
          <a
            href="#dashboard"
            className="text-xs font-medium text-[#93C5FD] hover:text-white underline-offset-4 hover:underline whitespace-nowrap shrink-0"
          >
            Switch sample profile in Dashboard
          </a>
        </div>

        <div
          key={profile.id}
          className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {profile.insights.map((item, idx) => (
            <article
              key={item.id}
              style={{ animationDelay: `${idx * 55}ms` }}
              className={`animate-fade-up flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1122] p-6 transition-colors duration-150 hover:border-white/20 ${
                idx === 4 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#A9B6D3]">
                  <InsightIcon category={item.category} />
                  <span>{item.category}</span>
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-white">
                  {item.headline}
                </h3>

                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="text-xs font-medium text-[#8D9BB9]">Observed Signal</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#CBD5E1]">{item.evidence}</p>
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs font-medium text-[#60A5FA]">Recommended Action</p>
                <p className="mt-1 text-sm leading-relaxed text-white">{item.action}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
