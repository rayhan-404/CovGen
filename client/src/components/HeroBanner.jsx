'use client';
import { ArrowRight } from 'lucide-react';

export function HeroBanner({ title, subtitle, visual }) {
  return (
    <section
      className="cov-banner relative overflow-hidden rounded-[28px] px-6 py-6 text-white shadow-[0_18px_40px_-18px_rgba(232,85,30,0.55)] sm:px-10 sm:py-8"
      aria-label={title}
    >
      <span
        className="pointer-events-none absolute -top-10 -left-10 h-40 w-40 rounded-full bg-white/10"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute left-24 top-6 h-8 w-8 rounded-full bg-white/15"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 sm:gap-8">
          {visual && <div className="hidden shrink-0 sm:block">{visual}</div>}
          <div className="flex flex-col gap-1">
            <h2 className="font-script text-3xl font-bold leading-tight drop-shadow-sm sm:text-4xl md:text-[44px]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm font-medium text-white/85 sm:text-[15px]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <span className="group relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-cov-orange-light sm:h-32 sm:w-32">
          <span
            className="absolute -right-2 -top-4 h-16 w-16 rounded-full bg-white/25"
            aria-hidden="true"
          />
          <span className="font-script text-xl font-bold text-cov-orange-dark transition-transform duration-300 group-hover:scale-110 sm:text-2xl">
            Click Here
          </span>
        </span>
      </div>
      <ArrowRight
        className="absolute bottom-4 right-40 h-4 w-4 opacity-40"
        aria-hidden="true"
      />
    </section>
  );
}
