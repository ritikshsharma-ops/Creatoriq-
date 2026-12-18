import { useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  Compass,
  Database,
  GitCompare,
  Lightbulb,
} from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/demoAnalytics';

const STEP_ICONS = [Database, BarChart2, GitCompare, Lightbulb, Compass];

export default function WorkingProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = WORKFLOW_STEPS[activeIndex];

  return (
    <section id="process" className="border-b border-white/10 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#60A5FA]">
            Our Working Process
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Five connected stages from raw metrics to clear creative action.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#B4C0DB]">
            Select any stage below to inspect what enters the workflow, how CREATORIQ processes it,
            and what practical clarity a creator receives.
          </p>
        </div>

        {/* Connected 5-Step Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-5">
          {WORKFLOW_STEPS.map((step, index) => {
            const Icon = STEP_ICONS[index];
            const isActive = index === activeIndex;
            const isLast = index === WORKFLOW_STEPS.length - 1;

            return (
              <div key={step.id} className="relative flex items-stretch">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isActive}
                  className={`group flex w-full flex-col justify-between rounded-xl border p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    isActive
                      ? 'border-[#3B82F6] bg-[#101936]'
                      : 'border-white/10 bg-[#0B1122] hover:border-white/25 hover:bg-[#0E152B]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-medium tabular-nums ${
                          isActive ? 'text-[#93C5FD]' : 'text-[#8D9BB9]'
                        }`}
                      >
                        {step.stepNumber}.
                      </span>
                      <Icon
                        className={`h-5 w-5 transition-colors ${
                          isActive ? 'text-[#60A5FA]' : 'text-[#64748B] group-hover:text-[#94A3B8]'
                        }`}
                      />
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{step.summary}</p>
                  </div>
                  <span
                    className={`mt-4 inline-block text-xs font-medium ${
                      isActive ? 'text-[#93C5FD]' : 'text-[#64748B] group-hover:text-[#CBD5E1]'
                    }`}
                  >
                    {isActive ? 'Selected stage' : 'Inspect stage'}
                  </span>
                </button>

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center pl-1 text-[#475569]"
                  >
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Stage Mechanism Detail Strip */}
        <div
          key={activeStep.id}
          className="animate-fade-in mt-6 rounded-xl border border-white/10 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 pb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              {activeStep.stepNumber}. {activeStep.title}
            </h3>
            <span className="text-xs text-[#8D9BB9]">
              Stage {activeIndex + 1} of {WORKFLOW_STEPS.length} in the CREATORIQ loop
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-[#8D9BB9]">Input</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E2E8F0]">
                {activeStep.inputLabel}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#A78BFA]">Processing Logic</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E2E8F0]">
                {activeStep.mechanismLabel}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#60A5FA]">Creator Benefit</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E2E8F0]">
                {activeStep.outcomeLabel}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
