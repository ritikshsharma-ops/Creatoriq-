import { CheckCircle2, Clock } from 'lucide-react';

const CURRENT_PROTOTYPE = [
  {
    title: 'YouTube, Instagram & Facebook OAuth Connectors',
    detail:
      'Server-side OAuth 2.0 connection flows ready to pull live channel, Page, and post metrics once developer credentials are configured.',
  },
  {
    title: 'Interactive Analytics, Heatmap & Goal Tracker',
    detail:
      'Recharts performance curves, Reel benchmarking, hourly Best Time to Post heatmaps, and monthly milestone tracking.',
  },
  {
    title: 'Growth & ROI Calculators + Insight Engine',
    detail:
      '6-month audience forecasting, financial & hourly ROI modeling, and rule-based content recommendations.',
  },
];

const PLANNED_FUTURE_SCOPE = [
  {
    title: 'Long-Term Historical Warehouse & Cross-Platform Sync',
    timeline: 'Planned Phase 2',
    detail:
      'Persist multi-month snapshots across YouTube, Instagram, and Facebook in a unified historical timeline rather than session-only sync.',
  },
  {
    title: 'Advanced Audience & Retention Analytics',
    timeline: 'Planned Phase 3',
    detail:
      'Video drop-off curves, topic clustering across dozens of uploads, and deeper audience active-hour cohort modeling.',
  },
  {
    title: 'Automated Weekly Insight Digests & Alerts',
    timeline: 'Planned Phase 4',
    detail:
      'Scheduled weekly email summaries flagging emerging format winners and engagement anomalies automatically.',
  },
];

export default function FutureScopeSection() {
  return (
    <section id="future-scope" className="border-b border-white/10 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#A78BFA]">
            Current Scope &amp; Future Roadmap
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Honest distinction between what works today and what comes next.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#B4C0DB]">
            Creators can connect YouTube, Instagram, and Facebook accounts via OAuth or explore
            the labelled demonstration profiles. Persistent multi-month warehousing and automated
            digest alerts are planned for upcoming phases.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Column 1: Existing Prototype Functionality */}
          <div className="rounded-xl border border-white/10 bg-[#0B1122] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#34D399]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Operational in Current Prototype</span>
            </div>
            <p className="mt-1.5 text-xs text-[#8D9BB9]">
              Available to test interactively on this page using demonstration data
            </p>

            <div className="mt-6 divide-y divide-white/10">
              {CURRENT_PROTOTYPE.map((item) => (
                <div key={item.title} className="py-4 first:pt-1 last:pb-1">
                  <h3 className="font-display text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A9B6D3]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Planned Future Scope */}
          <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#0D1226] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#A78BFA]">
              <Clock className="h-4 w-4 shrink-0" />
              <span>Planned Future Developments (Not Yet Operational)</span>
            </div>
            <p className="mt-1.5 text-xs text-[#8D9BB9]">
              Roadmap milestones designed beyond the current demonstration build
            </p>

            <div className="mt-6 divide-y divide-white/10">
              {PLANNED_FUTURE_SCOPE.map((item) => (
                <div key={item.title} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-[#C4B5FD]">{item.timeline}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A9B6D3]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
