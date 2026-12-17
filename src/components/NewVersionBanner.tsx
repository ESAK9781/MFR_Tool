import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export const NEW_VERSION_URL = 'https://esak9781.github.io/mfr-studio/';

/** Full-width notice pointing users to the new MFR Studio. */
export const NewVersionBanner: React.FC = () => (
  <div
    role="alert"
    className="relative z-40 w-screen max-w-full sm:w-auto bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 text-white shadow-lg border-b border-sky-300/40"
  >
    <div className="sticky left-0 w-screen max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
      <div className="flex items-center gap-3 flex-1 min-w-0 text-center sm:text-left">
        <Sparkles className="hidden sm:block w-7 h-7 shrink-0 text-amber-200" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-base sm:text-lg font-bold leading-snug">
            This tool has been updated. The new version is MFR Studio.
          </p>
          <p className="text-sm text-blue-50/90 leading-snug">
            It has desktop apps for macOS, Windows and Linux, a faster browser version, live AFH 33-337
            checks, PDF and Word export, and CAC signing. This page is no longer maintained.
          </p>
        </div>
      </div>
      <a
        href={NEW_VERSION_URL}
        className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm sm:text-base font-bold text-blue-700 shadow-md hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-white/50 transition"
      >
        Go to the new MFR Studio
        <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </a>
    </div>
  </div>
);
