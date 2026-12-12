import React from "react";
import { AlertCircle, ArrowLeft, RefreshCw, WifiOff } from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppErrorState, AppLanguage } from "../types/plant";

interface ErrorScreenProps {
  lang: AppLanguage;
  error: AppErrorState;
  onRetry: () => void;
  onBackHome: () => void;
}

export const ErrorScreen: React.FC<ErrorScreenProps> = ({
  lang,
  error,
  onRetry,
  onBackHome,
}) => {
  const dict = getTranslations(lang);
  const Icon = error.kind === "offline" ? WifiOff : AlertCircle;
  const isFileTooLarge = error.kind === "file_too_large";

  return (
    <div className="mx-auto max-w-[480px] py-8" data-testid="error-screen">
      <div className="rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-rose-200 space-y-5 dark:bg-[#18201c] dark:ring-rose-900/60">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#e8efe9]">
            {dict.error.title}
          </h2>
          <p className="text-lg text-slate-700 dark:text-slate-300">{error.message}</p>
        </div>

        <div className="space-y-3 pt-2">
          {!isFileTooLarge && (
            <button
              type="button"
              onClick={onRetry}
              aria-label={dict.error.retryBtn}
              className="flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
            >
              <RefreshCw className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{dict.error.retryBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackHome}
            aria-label={isFileTooLarge ? dict.error.pickOtherBtn : dict.error.backHomeBtn}
            className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl px-6 py-3 text-base font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 ${
              isFileTooLarge
                ? "min-h-[58px] bg-emerald-600 text-lg font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 focus-visible:ring-emerald-300"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 focus-visible:ring-slate-200"
            }`}
          >
            <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{isFileTooLarge ? dict.error.pickOtherBtn : dict.error.backHomeBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
