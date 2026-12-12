import React from "react";
import { AlertCircle, RefreshCw, WifiOff, ArrowLeft } from "lucide-react";
import type { AppErrorState } from "../types/plant";

interface ErrorScreenProps {
  error: AppErrorState;
  onRetry: () => void;
  onBackHome: () => void;
}

export const ErrorScreen: React.FC<ErrorScreenProps> = ({
  error,
  onRetry,
  onBackHome,
}) => {
  const Icon = error.kind === "offline" ? WifiOff : AlertCircle;

  return (
    <div className="py-8" data-testid="error-screen">
      <div className="rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-rose-200 space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-600">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Ups, belum berhasil</h2>
          <p className="text-lg text-slate-700">{error.message}</p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-transform hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <RefreshCw className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl border border-slate-200 bg-slate-50 px-6 py-3 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          >
            <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    </div>
  );
};
