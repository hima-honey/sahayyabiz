import React from 'react';
import SpeakButton from './SpeakButton';
import SampleBadge from './SampleBadge';

export default function PageHeader({
  eyebrow,
  title,
  description,
  speakText,
  sampleLabel,
  rightContent,
}) {
  return (
    <section className="border-b border-cream-300/70 bg-gradient-to-b from-cream-100 to-cream-50 py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              {eyebrow && (
                <span className="inline-flex items-center rounded-full bg-forest-900/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-900">
                  {eyebrow}
                </span>
              )}
              {sampleLabel && <SampleBadge label={sampleLabel} />}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
              {title}
            </h1>
            {description && (
              <p className="mt-3 text-base leading-relaxed text-forest-950/75 sm:text-lg">
                {description}
              </p>
            )}
            {speakText && (
              <div className="mt-4">
                <SpeakButton id={`header-${title}`} text={speakText} label="Listen to Page Overview" />
              </div>
            )}
          </div>
          {rightContent && <div className="shrink-0">{rightContent}</div>}
        </div>
      </div>
    </section>
  );
}
