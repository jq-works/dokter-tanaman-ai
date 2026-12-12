import React, { useEffect, useState } from "react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage } from "../types/plant";

interface AnalyzingScreenProps {
  lang: AppLanguage;
  imageUrl: string;
  isRetrying?: boolean;
}

export const AnalyzingScreen: React.FC<AnalyzingScreenProps> = ({
  lang,
  imageUrl,
  isRetrying = false,
}) => {
  const dict = getTranslations(lang);
  const scanMessages = [
    dict.analyzing.step1,
    dict.analyzing.step2,
    dict.analyzing.step3,
  ];

  const [step, setStep] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    setStep(0);
    setElapsedMs(0);

    const stepTimer = window.setInterval(() => {
      setStep((prev) => (prev < scanMessages.length ? prev + 1 : prev));
    }, 1500);

    const start = Date.now();
    const progressTimer = window.setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);

    return () => {
      window.clearInterval(stepTimer);
      window.clearInterval(progressTimer);
    };
  }, [imageUrl, scanMessages.length]);

  const progressPercent = Math.min(90, Math.round((elapsedMs / 10_000) * 90));
  const isSlow = elapsedMs >= 15_000;

  let activeMessage: string;
  if (isSlow) {
    activeMessage = dict.analyzing.slowMessage;
  } else if (isRetrying || step >= scanMessages.length) {
    activeMessage = dict.analyzing.retryMessage;
  } else {
    activeMessage = scanMessages[step];
  }

  return (
    <div
      className="mx-auto flex max-w-[480px] flex-col items-center justify-center py-6 space-y-6"
      data-testid="analyzing-screen"
    >
      {/* Photo container with animated vertical green scan line */}
      <div className="relative w-full overflow-hidden rounded-3xl bg-slate-900 shadow-lg ring-1 ring-emerald-900/15 aspect-[4/5] max-h-[420px]">
        <img
          src={imageUrl}
          alt={dict.analyzing.step2}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 bg-emerald-950/15" />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-scan-sweep h-full w-full">
            <div className="h-1.5 w-full bg-emerald-400 shadow-[0_0_24px_6px_rgba(52,211,153,0.85)]" />
            <div className="h-16 w-full bg-gradient-to-b from-emerald-400/30 to-transparent" />
          </div>
        </div>
      </div>

      {/* Cycling analysis status text + smooth progress bar */}
      <div className="w-full rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-emerald-950/5 space-y-4 dark:bg-[#18201c] dark:ring-white/10">
        <div>
          <p
            aria-live="polite"
            data-testid="analyzing-status-text"
            className="text-xl font-bold text-emerald-800 transition-opacity duration-200 dark:text-emerald-300"
          >
            {activeMessage}
          </p>
          <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
            {dict.analyzing.subtext}
          </p>
        </div>

        <div
          className="h-3 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          data-testid="analyzing-progress-bar"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-[width] duration-200 ease-out dark:bg-emerald-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
