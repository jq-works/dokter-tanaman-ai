import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Eye,
  Focus,
  Image as ImageIcon,
  Leaf,
  Moon,
  Sparkles,
  Stethoscope,
  Sun,
  Wind,
  X,
} from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage } from "../types/plant";

interface ScanGuideScreenProps {
  lang: AppLanguage;
  targetPlantNickname?: string;
  onSelectPhoto: (file: File) => void;
  onCancel: () => void;
}

export const ScanGuideScreen: React.FC<ScanGuideScreenProps> = ({
  lang,
  targetPlantNickname,
  onSelectPhoto,
  onCancel,
}) => {
  const dict = getTranslations(lang);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [showExamples, setShowExamples] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectPhoto(file);
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-5 pb-6" data-testid="scan-guide-screen">
      <div className="flex items-center">
        <button
          type="button"
          onClick={onCancel}
          aria-label={dict.scan.back}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-semibold text-emerald-800 hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{dict.scan.back}</span>
        </button>
      </div>

      {targetPlantNickname && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-base font-semibold text-emerald-950">
          {dict.scan.recheckingPrefix} <strong>{targetPlantNickname}</strong>
        </div>
      )}

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-950/8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {dict.scan.guideTitle}
          </h1>
          <p className="mt-1 text-base text-slate-600">
            {dict.scan.guideSubtitle}
          </p>
        </div>

        <ul className="space-y-3">
          <li className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 text-base font-medium text-slate-800">
            <Focus className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{dict.scan.tipClose}</span>
          </li>
          <li className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 text-base font-medium text-slate-800">
            <Sun className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{dict.scan.tipBright}</span>
          </li>
          <li className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 text-base font-medium text-slate-800">
            <Sparkles className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{dict.scan.tipSingle}</span>
          </li>
        </ul>

        <div>
          <button
            type="button"
            onClick={() => setShowExamples(true)}
            aria-label={dict.scan.exampleLink}
            data-testid="good-photo-example-button"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-bold text-emerald-700 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Eye className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="underline underline-offset-4">{dict.scan.exampleLink}</span>
          </button>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
          data-testid="camera-file-input"
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
          data-testid="gallery-file-input"
          className="hidden"
        />

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            aria-label={dict.scan.takePhotoBtn}
            className="flex min-h-[64px] w-full items-center justify-center gap-2.5 rounded-3xl bg-emerald-600 px-6 py-4 text-xl font-bold text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <Camera className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{dict.scan.takePhotoBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            aria-label={dict.scan.galleryBtn}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-3xl border-2 border-emerald-200 bg-emerald-50/70 px-6 py-3.5 text-lg font-semibold text-emerald-900 transition-colors duration-200 hover:bg-emerald-100/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
          >
            <ImageIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{dict.scan.galleryBtn}</span>
          </button>
        </div>
      </section>

      {/* Good vs Bad Photo Example Sheet/Dialog */}
      {showExamples && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="photo-example-title"
          data-testid="photo-example-modal"
        >
          <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4 md:rounded-3xl">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="photo-example-title"
                className="text-xl font-bold text-slate-900"
              >
                {dict.scan.exampleModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowExamples(false)}
                aria-label={dict.scan.exampleCloseBtn}
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50/70 p-4 space-y-2.5">
                <div className="flex h-28 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-lime-100">
                  <div className="flex flex-col items-center gap-2 text-emerald-700">
                    <Leaf className="h-11 w-11" aria-hidden="true" />
                    <div className="flex items-center gap-2">
                      <Sun className="h-5 w-5 text-amber-500" aria-hidden="true" />
                      <Focus className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                    </div>
                  </div>
                </div>
                <p className="text-base font-bold text-emerald-950">
                  {dict.scan.exampleGoodTitle}
                </p>
                <p className="text-sm leading-relaxed text-emerald-900">
                  {dict.scan.exampleGoodDesc}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-rose-300 bg-rose-50/70 p-4 space-y-2.5">
                <div className="flex h-28 items-center justify-center rounded-2xl bg-slate-800/90">
                  <div className="flex flex-col items-center gap-2 opacity-60 blur-[0.8px]">
                    <Leaf className="h-7 w-7 text-slate-300" aria-hidden="true" />
                    <div className="flex items-center gap-2 text-slate-300">
                      <Moon className="h-4 w-4" aria-hidden="true" />
                      <Wind className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                </div>
                <p className="text-base font-bold text-rose-950">
                  {dict.scan.exampleBadTitle}
                </p>
                <p className="text-sm leading-relaxed text-rose-900">
                  {dict.scan.exampleBadDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowExamples(false)}
              className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-emerald-600 px-5 py-3 text-base font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
            >
              {dict.scan.exampleCloseBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface ScanReviewScreenProps {
  lang: AppLanguage;
  previewUrl: string;
  isDark?: boolean;
  complaint: string;
  targetPlantNickname?: string;
  onComplaintChange: (val: string) => void;
  onStartAnalyze: () => void;
  onChangePhoto: () => void;
}

export const ScanReviewScreen: React.FC<ScanReviewScreenProps> = ({
  lang,
  previewUrl,
  isDark = false,
  complaint,
  targetPlantNickname,
  onComplaintChange,
  onStartAnalyze,
  onChangePhoto,
}) => {
  const dict = getTranslations(lang);

  return (
    <div className="space-y-5 pb-6" data-testid="scan-review-screen">
      <div className="flex items-center">
        <button
          type="button"
          onClick={onChangePhoto}
          aria-label={dict.scan.changePhotoBtn}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-semibold text-emerald-800 hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{dict.scan.changePhotoBtn}</span>
        </button>
      </div>

      {targetPlantNickname && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-base font-semibold text-emerald-950">
          {dict.scan.recheckingPrefix} <strong>{targetPlantNickname}</strong>
        </div>
      )}

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          {dict.scan.reviewTitle}
        </h1>

        <div className="overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={previewUrl}
            alt={dict.scan.reviewTitle}
            referrerPolicy="no-referrer"
            className="max-h-[340px] w-full object-cover"
          />
        </div>

        {isDark && (
          <div
            role="status"
            data-testid="dark-photo-warning"
            className="flex items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-base font-semibold text-amber-950"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>{dict.scan.darkWarning}</span>
          </div>
        )}

        <div>
          <label htmlFor="review-complaint-input" className="sr-only">
            {dict.scan.complaintPlaceholder}
          </label>
          <input
            id="review-complaint-input"
            type="text"
            value={complaint}
            onChange={(e) => onComplaintChange(e.target.value)}
            maxLength={200}
            placeholder={dict.scan.complaintPlaceholder}
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
          />
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={onStartAnalyze}
            aria-label={dict.scan.startAnalyzeBtn}
            className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-6 py-4 text-xl font-bold text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <Stethoscope className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span>{dict.scan.startAnalyzeBtn}</span>
          </button>

          <button
            type="button"
            onClick={onChangePhoto}
            aria-label={dict.scan.changePhotoBtn}
            className="flex min-h-[50px] w-full items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-5 py-3 text-base font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          >
            {dict.scan.changePhotoBtn}
          </button>
        </div>
      </section>
    </div>
  );
};
