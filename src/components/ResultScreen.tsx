import React, { useRef, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getSpeechLocale, getTranslations } from "../i18n/translations";
import { askPlantDoctor } from "../services/plantApi";
import type {
  AppLanguage,
  ChatMessage,
  PlantDiagnosis,
  PlantStatus,
  PreviousCheckContext,
  ProgressStatus,
} from "../types/plant";
import { formatShortIndonesianDate } from "../utils/gardenLogic";
import { generateShareCardPng } from "../utils/imageUtils";
import {
  getStatusLabel,
  type SpeechSectionSegment,
} from "../utils/plantLogic";

export type SpeakingSection = SpeechSectionSegment["sectionId"] | null;

interface ResultScreenProps {
  lang: AppLanguage;
  diagnosis: PlantDiagnosis;
  imageUrl: string;
  createdAt?: number;
  previousCheck?: PreviousCheckContext;
  checkedSteps: boolean[];
  reminderTime: string;
  savedPlantId?: string;
  isSpeaking: boolean;
  speakingSection: SpeakingSection;
  speechNotice: string;
  onToggleSpeech: () => void;
  onToggleStep: (index: number) => void;
  onRetakePhoto: (file: File) => void;
  onCorrectPlantName: (correctName: string) => void;
  onRecheckThisPlant: () => void;
  onBackHome: () => void;
  onOpenSaveSheet: () => void;
  onOpenGardenPlant: (plantId: string) => void;
  onDownloadReminder: () => void;
  reminderSaved: boolean;
  onShareText: () => void;
  shareFeedback: string;
}

const CONFETTI_COLORS = [
  "bg-emerald-500",
  "bg-amber-400",
  "bg-sky-400",
  "bg-rose-400",
  "bg-lime-500",
  "bg-teal-400",
];

function getStatusCardTheme(status: PlantStatus) {
  switch (status) {
    case "sehat":
      return {
        container: "bg-emerald-600 text-white shadow-emerald-600/20 dark:bg-emerald-700",
        subtext: "text-emerald-50",
        badge: "bg-white/20 text-white",
        pointerLeft: "16.66%",
        Icon: CheckCircle2,
      };
    case "perhatian":
      return {
        container:
          "bg-amber-400 text-slate-950 shadow-amber-400/25 dark:bg-amber-500 dark:text-slate-950",
        subtext: "text-slate-900/85",
        badge: "bg-slate-950/12 text-slate-950",
        pointerLeft: "50%",
        Icon: AlertTriangle,
      };
    case "darurat":
      return {
        container: "bg-rose-600 text-white shadow-rose-600/20 dark:bg-rose-700",
        subtext: "text-rose-50",
        badge: "bg-white/20 text-white",
        pointerLeft: "83.33%",
        Icon: AlertOctagon,
      };
  }
}

function getProgressBadgeStyle(progress: ProgressStatus): string {
  switch (progress) {
    case "membaik":
      return "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-100 dark:ring-emerald-700";
    case "memburuk":
      return "bg-rose-100 text-rose-900 ring-1 ring-rose-300 dark:bg-rose-900/60 dark:text-rose-100 dark:ring-rose-700";
    case "sama":
    case "pertama":
      return "bg-amber-100 text-amber-950 ring-1 ring-amber-300 dark:bg-amber-900/60 dark:text-amber-100 dark:ring-amber-700";
  }
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  lang,
  diagnosis,
  imageUrl,
  createdAt,
  previousCheck,
  checkedSteps,
  reminderTime,
  savedPlantId,
  isSpeaking,
  speakingSection,
  speechNotice,
  onToggleSpeech,
  onToggleStep,
  onRetakePhoto,
  onCorrectPlantName,
  onRecheckThisPlant,
  onBackHome,
  onOpenSaveSheet,
  onOpenGardenPlant,
  onDownloadReminder,
  reminderSaved,
  onShareText,
  shareFeedback,
}) => {
  const dict = getTranslations(lang);
  const retakeInputRef = useRef<HTMLInputElement>(null);

  const [showWrongPlantForm, setShowWrongPlantForm] = useState(false);
  const [wrongPlantDraft, setWrongPlantDraft] = useState("");
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [cardToast, setCardToast] = useState("");

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [questionInput, setQuestionInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [chatError, setChatError] = useState("");

  const handleRetakeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRetakePhoto(file);
    }
    e.target.value = "";
  };

  if (!diagnosis.isPlant) {
    return (
      <div className="mx-auto max-w-[480px] space-y-5 py-4" data-testid="not-plant-screen">
        {imageUrl && (
          <div className="overflow-hidden rounded-3xl bg-slate-100 shadow-sm dark:bg-black/30">
            <img
              src={imageUrl}
              alt={dict.brandName}
              referrerPolicy="no-referrer"
              className="h-56 w-full object-cover"
            />
          </div>
        )}

        <div className="rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-200 space-y-5 dark:bg-[#18201c] dark:ring-white/10">
          <p className="text-xl font-bold leading-relaxed text-slate-900 dark:text-[#e8efe9]">
            {dict.result.notPlantMsg}
          </p>

          <button
            type="button"
            onClick={onBackHome}
            aria-label={dict.result.tryAgainBtn}
            className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <span>{dict.result.tryAgainBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  const isHealthy = diagnosis.status === "sehat";
  const quickQuestions = isHealthy
    ? dict.result.quickHealthyChips
    : dict.result.quickProblemChips;
  const theme = getStatusCardTheme(diagnosis.status);
  const StatusIcon = theme.Icon;
  const statusLabel = getStatusLabel(diagnosis.status, lang);

  const confidenceLabel =
    diagnosis.confidence >= 75
      ? dict.result.confidenceHigh
      : diagnosis.confidence >= 50
      ? dict.result.confidenceMedium
      : dict.result.confidenceLow;

  const confidenceTone =
    diagnosis.confidence >= 75
      ? "bg-emerald-950/20 text-white"
      : diagnosis.confidence >= 50
      ? "bg-amber-950/20 text-current"
      : "bg-rose-950/25 text-current";

  const allStepsCompleted =
    diagnosis.todaySteps.length > 0 &&
    diagnosis.todaySteps.every((_, i) => Boolean(checkedSteps[i]));

  const handleToggleChecklistStep = (index: number) => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(30);
    }
    onToggleStep(index);
  };

  const handleSendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isAsking) return;

    const userMsg: ChatMessage = { role: "user", text: trimmed };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setQuestionInput("");
    setChatError("");
    setIsAsking(true);

    try {
      const answer = await askPlantDoctor({
        diagnosis,
        question: trimmed,
        history: chatMessages,
        language: lang,
      });
      setChatMessages([...nextHistory, { role: "doctor", text: answer }]);
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : dict.error.server;
      setChatError(message);
    } finally {
      setIsAsking(false);
    }
  };

  const handleShareCard = async () => {
    if (isGeneratingCard) return;
    setIsGeneratingCard(true);
    setCardToast("");

    try {
      const blob = await generateShareCardPng({
        diagnosis,
        imageUrl,
        appUrl:
          typeof window !== "undefined" ? window.location.origin : "doktertanaman.app",
        lang,
      });
      const slug = (diagnosis.plantName || "tanaman")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const file = new File([blob], `kartu-${slug || "tanaman"}.png`, {
        type: "image/png",
      });

      const canShareFiles =
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });

      if (canShareFiles) {
        try {
          await navigator.share({
            title: `${dict.brandName}: ${diagnosis.plantName}`,
            files: [file],
          });
          setCardToast(dict.result.shareCardDone);
          window.setTimeout(() => setCardToast(""), 3500);
          return;
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") {
            return;
          }
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `kartu-${slug || "tanaman"}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setCardToast(dict.result.shareCardDone);
      window.setTimeout(() => setCardToast(""), 3500);
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const showProgressCard =
    Boolean(previousCheck) && diagnosis.progress !== "pertama";

  const statusHighlightRing =
    speakingSection === "status"
      ? "ring-4 ring-emerald-400 dark:ring-emerald-300"
      : "";
  const explanationHighlightRing =
    speakingSection === "explanation"
      ? "ring-4 ring-emerald-500 dark:ring-emerald-400"
      : "ring-1 ring-slate-200/70 dark:ring-white/10";
  const stepsHighlightRing =
    speakingSection === "steps"
      ? "ring-4 ring-emerald-500 dark:ring-emerald-400"
      : "ring-1 ring-slate-200/70 dark:ring-white/10";
  const preventionHighlightRing =
    speakingSection === "prevention"
      ? "ring-4 ring-emerald-500 dark:ring-emerald-400"
      : "ring-1 ring-slate-200/70 dark:ring-white/10";

  return (
    <div className="space-y-5 pb-36 lg:pb-8" data-testid="result-screen">
      <input
        ref={retakeInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleRetakeFileChange}
        tabIndex={-1}
        aria-hidden="true"
        data-testid="retake-file-input"
        className="hidden"
      />

      {/* Top Back Button */}
      <div className="flex items-center justify-between gap-3" data-print-hide="true">
        <button
          type="button"
          onClick={onBackHome}
          aria-label={dict.result.backHome}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-semibold text-emerald-800 transition-colors hover:bg-emerald-100/70 dark:text-emerald-300 dark:hover:bg-emerald-950/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{dict.result.backHome}</span>
        </button>

        {isSpeaking && (
          <span className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            <Volume2 className="h-4 w-4 animate-pulse" aria-hidden="true" />
            <span>{getSpeechLocale(lang) === "en-US" ? "Reading..." : "Membaca..."}</span>
          </span>
        )}
      </div>

      {/* Special Case: photoTip yellow banner */}
      {diagnosis.photoTip && (
        <div
          className="rounded-3xl border border-amber-300 bg-amber-50 p-5 shadow-sm space-y-3 dark:border-amber-700/60 dark:bg-amber-950/40"
          data-testid="photo-tip-banner"
          data-print-hide="true"
        >
          <p className="text-base font-semibold text-amber-950 dark:text-amber-100">
            {dict.result.photoTipPrefix} {diagnosis.photoTip}
          </p>
          <button
            type="button"
            onClick={() => retakeInputRef.current?.click()}
            aria-label={dict.result.retakeBtn}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-2.5 text-base font-bold text-slate-950 transition-colors hover:bg-amber-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200"
          >
            <Camera className="h-5 w-5" aria-hidden="true" />
            <span>{dict.result.retakeBtn}</span>
          </button>
        </div>
      )}

      {/* Main 2-column Desktop / 1-column Mobile Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7 items-start print-single-column">
        {/* LEFT COLUMN (40% = 5/12 cols, sticky on desktop) */}
        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-6">
          <section
            className={`print-card rounded-3xl p-6 shadow-lg transition-all duration-200 ${theme.container} ${statusHighlightRing}`}
            data-testid="status-card"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div
                  className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-1.5 text-base font-bold ${theme.badge}`}
                >
                  <StatusIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{statusLabel}</span>
                </div>

                <h1 className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                  {diagnosis.plantName || "Tanaman"}
                </h1>

                {diagnosis.latinName && (
                  <p className={`font-latin mt-1 text-base italic ${theme.subtext}`}>
                    {diagnosis.latinName}
                  </p>
                )}
              </div>

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={diagnosis.plantName}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 shrink-0 rounded-2xl border-2 border-white/30 object-cover shadow-sm lg:hidden"
                />
              )}
            </div>

            {imageUrl && (
              <div className="mt-4 hidden overflow-hidden rounded-2xl border-2 border-white/30 bg-black/10 lg:block">
                <img
                  src={imageUrl}
                  alt={diagnosis.plantName}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            )}

            {!isHealthy && diagnosis.problem && (
              <div
                className="mt-4 rounded-2xl bg-black/12 px-4 py-3"
                data-testid="problem-box"
              >
                <p className="text-lg font-bold leading-snug">{diagnosis.problem}</p>
              </div>
            )}

            {/* 3-segment Health Meter + Confidence Pill */}
            <div className="mt-4 space-y-2.5">
              <div
                className="rounded-2xl bg-white/95 p-2.5 shadow-inner dark:bg-slate-950/75"
                data-testid="health-meter"
                aria-label={`${statusLabel}`}
              >
                <div className="relative flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="w-1/3 bg-emerald-500" />
                  <div className="w-1/3 bg-amber-400" />
                  <div className="w-1/3 bg-rose-500" />
                </div>
                <div className="relative h-3">
                  <span
                    className="absolute top-0.5 -translate-x-1/2 text-xs font-extrabold text-slate-900 dark:text-white"
                    style={{ left: theme.pointerLeft }}
                    aria-hidden="true"
                  >
                    ▲
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  data-testid="confidence-pill"
                  className={`inline-flex items-center rounded-xl px-3 py-1 text-sm font-bold ${confidenceTone}`}
                >
                  {confidenceLabel} ({diagnosis.confidence}%)
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setWrongPlantDraft(diagnosis.plantName);
                    setShowWrongPlantForm((v) => !v);
                  }}
                  aria-expanded={showWrongPlantForm}
                  data-testid="wrong-plant-toggle"
                  data-print-hide="true"
                  className="min-h-[36px] rounded-xl px-2.5 py-1 text-sm font-bold underline underline-offset-2 opacity-90 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {dict.result.wrongPlantLink}
                </button>
              </div>
            </div>

            {/* Inline "Bukan tanaman ini?" correction form */}
            {showWrongPlantForm && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = wrongPlantDraft.trim();
                  if (!clean) return;
                  setShowWrongPlantForm(false);
                  onCorrectPlantName(clean);
                }}
                data-testid="wrong-plant-form"
                data-print-hide="true"
                className="mt-3 flex gap-2 rounded-2xl bg-white/95 p-2.5 text-slate-900 shadow-sm dark:bg-slate-900 dark:text-[#e8efe9]"
              >
                <label htmlFor="wrong-plant-input" className="sr-only">
                  {dict.result.wrongPlantPlaceholder}
                </label>
                <input
                  id="wrong-plant-input"
                  type="text"
                  value={wrongPlantDraft}
                  onChange={(e) => setWrongPlantDraft(e.target.value)}
                  maxLength={80}
                  placeholder={dict.result.wrongPlantPlaceholder}
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/20 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!wrongPlantDraft.trim()}
                  className="min-h-[44px] shrink-0 rounded-xl bg-emerald-600 px-3.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-400"
                >
                  {dict.result.wrongPlantSubmit}
                </button>
              </form>
            )}
          </section>

          {/* Desktop Action Panel (hidden on mobile because mobile uses ResultStickyBar) */}
          <section
            data-print-hide="true"
            className="hidden lg:block rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-2.5 dark:bg-[#18201c] dark:ring-white/10"
          >
            {savedPlantId ? (
              <button
                type="button"
                onClick={() => onOpenGardenPlant(savedPlantId)}
                aria-label={dict.result.viewInGardenBtn}
                className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
              >
                {dict.result.viewInGardenBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSaveSheet}
                aria-label={dict.result.saveToGardenBtn}
                className="flex min-h-[50px] w-full items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
              >
                <Plus className="h-5 w-5 shrink-0 text-white" aria-hidden="true" />
                <span>{dict.result.saveToGardenBtn.replace(/^➕\s*/, "")}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRecheckThisPlant}
              aria-label={dict.result.recheckPlantBtn}
              className="flex min-h-[48px] w-full items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-base font-bold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
            >
              {dict.result.recheckPlantBtn}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleSpeech}
                aria-label={isSpeaking ? dict.result.stopReadingBtn : dict.result.readAloudBtn}
                className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-sm font-bold transition-colors ${
                  isSpeaking
                    ? "border-slate-900 bg-slate-900 text-white dark:border-emerald-500 dark:bg-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
                }`}
              >
                {isSpeaking ? (
                  <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">
                  {isSpeaking ? dict.result.stopReadingBtn : dict.result.readAloudBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={onDownloadReminder}
                aria-label={dict.result.remindMeBtn}
                className="flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
              >
                <span className="truncate">{dict.result.remindMeBtn}</span>
              </button>

              <button
                type="button"
                onClick={onShareText}
                aria-label={dict.result.shareBtn}
                className="flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
              >
                <span className="truncate">{dict.result.shareBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareCard()}
                disabled={isGeneratingCard}
                aria-label={dict.result.shareCardBtn}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
              >
                <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isGeneratingCard ? dict.result.shareCardGenerating : dict.result.shareCardBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                aria-label={dict.result.printBtn}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
              >
                <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{dict.result.printBtn}</span>
              </button>

              <button
                type="button"
                onClick={onBackHome}
                aria-label={dict.result.scanAnotherBtn}
                className="flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
              >
                <span className="truncate">{dict.result.scanAnotherBtn}</span>
              </button>
            </div>

            {(speechNotice || shareFeedback || cardToast || reminderSaved) && (
              <p
                role="status"
                className="rounded-2xl bg-emerald-50 px-3 py-2 text-center text-sm font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
              >
                {speechNotice ||
                  cardToast ||
                  shareFeedback ||
                  (reminderSaved ? dict.result.reminderDownloaded : "")}
              </p>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (60% = 7/12 cols) */}
        <div className="space-y-5 lg:col-span-7">
          {/* Progress Comparison Card (BAGIAN 2.9) */}
          {showProgressCard && previousCheck && (
            <section
              data-testid="progress-comparison-card"
              className="print-card rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-200 space-y-4 dark:bg-[#18201c] dark:ring-emerald-800/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
                  {dict.result.progressCardTitle}
                </h2>
                <span
                  data-testid="progress-badge"
                  className={`inline-flex items-center rounded-2xl px-3.5 py-1 text-sm font-extrabold ${getProgressBadgeStyle(
                    diagnosis.progress
                  )}`}
                >
                  {dict.result.progressBadges[diagnosis.progress]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3 text-center space-y-2 dark:bg-white/5">
                  {previousCheck.thumbnail ? (
                    <img
                      src={previousCheck.thumbnail}
                      alt={dict.result.progressBefore}
                      referrerPolicy="no-referrer"
                      className="aspect-square w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-slate-200 text-2xl dark:bg-white/10">
                      🌱
                    </div>
                  )}
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {dict.result.progressBefore}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatShortIndonesianDate(previousCheck.date, lang)}
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-50/70 p-3 text-center space-y-2 dark:bg-emerald-950/40">
                  <img
                    src={imageUrl}
                    alt={dict.result.progressAfter}
                    referrerPolicy="no-referrer"
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                  <p className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                    {dict.result.progressAfter}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    {formatShortIndonesianDate(createdAt ?? Date.now(), lang)}
                  </p>
                </div>
              </div>

              {diagnosis.progressNote && (
                <p className="rounded-2xl bg-slate-50 px-4 py-3 text-base font-medium leading-relaxed text-slate-800 dark:bg-white/5 dark:text-slate-200">
                  {diagnosis.progressNote}
                </p>
              )}
            </section>
          )}

          {/* 2. "Masalahnya apa?" */}
          <section
            data-testid="explanation-section"
            className={`print-card rounded-3xl bg-white p-6 shadow-sm space-y-2 transition-all duration-200 dark:bg-[#18201c] ${explanationHighlightRing}`}
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
              {dict.result.whatIsWrongTitle}
            </h2>
            <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {diagnosis.explanation}
            </p>
          </section>

          {/* 3. "Lakukan Hari Ini ✅" or "Perawatan Rutin 🌿" */}
          <section
            data-testid="steps-section"
            className={`print-card rounded-3xl bg-white p-6 shadow-sm space-y-4 transition-all duration-200 dark:bg-[#18201c] ${stepsHighlightRing}`}
          >
            <h2
              className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]"
              data-testid="steps-heading"
            >
              {isHealthy ? dict.result.stepsTitleHealthy : dict.result.stepsTitleProblem}
            </h2>
            <ul className="space-y-3" data-testid="today-steps-list">
              {diagnosis.todaySteps.map((step, index) => {
                const isChecked = Boolean(checkedSteps[index]);
                return (
                  <li key={index}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      aria-label={`${index + 1}. ${step}`}
                      onClick={() => handleToggleChecklistStep(index)}
                      className={`flex min-h-[56px] w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 ${
                        isChecked
                          ? "border-emerald-300 bg-emerald-50/80 dark:border-emerald-700 dark:bg-emerald-950/50"
                          : "border-slate-200 bg-slate-50/60 hover:bg-emerald-50/40 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-base font-bold transition-transform duration-200 ${
                          isChecked
                            ? "scale-110 bg-emerald-600 text-white"
                            : "border-2 border-emerald-500 bg-white text-emerald-800 dark:bg-transparent dark:text-emerald-300"
                        }`}
                        aria-hidden="true"
                      >
                        {isChecked ? <Check className="h-4 w-4 stroke-[3]" /> : index + 1}
                      </span>
                      <span
                        className={`text-base leading-relaxed transition-colors duration-200 ${
                          isChecked
                            ? "line-through text-slate-400 dark:text-slate-500"
                            : "font-medium text-slate-800 dark:text-slate-100"
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {allStepsCompleted && (
              <div
                role="status"
                data-testid="all-steps-celebration"
                className="relative overflow-hidden rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-4 text-center font-bold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-100"
              >
                <div className="pointer-events-none absolute inset-0 flex justify-around" aria-hidden="true">
                  {CONFETTI_COLORS.map((clr, idx) => (
                    <span
                      key={idx}
                      className={`confetti-piece h-2.5 w-2.5 rounded-sm ${clr}`}
                      style={{ animationDelay: `${idx * 90}ms` }}
                    />
                  ))}
                </div>
                <p className="relative text-base sm:text-lg">
                  {dict.result.allStepsCelebration}
                </p>
              </div>
            )}
          </section>

          {/* 4. "Bahan yang dibutuhkan" */}
          <section className="print-card rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-3 dark:bg-[#18201c] dark:ring-white/10">
            <h2 className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
              {dict.result.materialsTitle}
            </h2>
            {diagnosis.materials.length > 0 ? (
              <div className="flex flex-wrap gap-2.5" data-testid="materials-chips">
                {diagnosis.materials.map((material, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-base font-medium text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100"
                  >
                    {material}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-base text-slate-600 dark:text-slate-300">
                {dict.result.materialsEmpty}
              </p>
            )}
          </section>

          {/* 5. Contagious red banner (hidden when sehat) */}
          {!isHealthy && diagnosis.contagious && (
            <div
              role="alert"
              data-testid="contagious-banner"
              className="print-card rounded-3xl border border-rose-200 bg-rose-50 p-5 text-base font-bold text-rose-900 shadow-sm dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {dict.result.contagiousBanner}
            </div>
          )}

          {/* 6. "Cek lagi dalam X hari" */}
          <section className="print-card rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-200/70 space-y-4 dark:bg-[#18201c] dark:ring-emerald-800/60">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
                {dict.result.recheckTitle(diagnosis.recheckDays)}
              </h2>
              <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
                {dict.result.recheckSub(reminderTime)}
              </p>
              {reminderSaved && (
                <p
                  className="mt-2 text-base font-semibold text-emerald-700 dark:text-emerald-300"
                  role="status"
                >
                  {dict.result.reminderDownloaded}
                </p>
              )}
            </div>

            {/* Desktop inline reminder button (hidden on mobile because ResultStickyBar has Ingatkan) */}
            <button
              type="button"
              onClick={onDownloadReminder}
              aria-label={dict.result.remindMeBtn}
              data-print-hide="true"
              className="hidden lg:inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
            >
              <span className="whitespace-nowrap">{dict.result.remindMeBtn}</span>
            </button>
          </section>

          {/* 7. "Supaya tidak terulang" */}
          <section
            className={`print-card rounded-3xl bg-white p-6 shadow-sm space-y-3 transition-all duration-200 dark:bg-[#18201c] ${preventionHighlightRing}`}
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
              {dict.result.preventionTitle}
            </h2>
            <ul className="space-y-3">
              {diagnosis.prevention.slice(0, 2).map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-base leading-relaxed text-slate-800 dark:bg-white/5 dark:text-slate-200"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Mobile-only Share Card & Recheck Plant actions */}
          <section
            data-print-hide="true"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden"
          >
            <button
              type="button"
              onClick={() => void handleShareCard()}
              disabled={isGeneratingCard}
              aria-label={dict.result.shareCardBtn}
              data-testid="share-card-button"
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-3xl border-2 border-emerald-300 bg-white px-5 py-3 text-base font-bold text-emerald-900 shadow-sm hover:bg-emerald-50 dark:border-emerald-700 dark:bg-[#18201c] dark:text-emerald-200"
            >
              <ImageIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {isGeneratingCard ? dict.result.shareCardGenerating : dict.result.shareCardBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={onRecheckThisPlant}
              aria-label={dict.result.recheckPlantBtn}
              data-testid="result-recheck-button"
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-base font-bold text-emerald-950 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100"
            >
              <RefreshCw className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{dict.result.recheckPlantBtn}</span>
            </button>
          </section>

          {(cardToast || speechNotice) && (
            <p
              role="status"
              className="lg:hidden rounded-2xl bg-emerald-50 px-4 py-3 text-center text-base font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
            >
              {cardToast || speechNotice}
            </p>
          )}

          {/* 9. "💬 Tanya Dokter Tanaman" */}
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-4 dark:bg-[#18201c] dark:ring-white/10">
            <h2 className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
              {dict.result.chatTitle}
            </h2>

            <div
              className="flex flex-wrap gap-2"
              data-testid="quick-question-chips"
              data-print-hide="true"
            >
              {quickQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isAsking}
                  aria-label={q}
                  onClick={() => void handleSendQuestion(q)}
                  className="min-h-[44px] rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-base font-medium text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  {q}
                </button>
              ))}
            </div>

            {chatMessages.length > 0 && (
              <div className="space-y-3 pt-1" data-testid="chat-messages">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl px-4 py-3 text-base leading-relaxed ${
                      msg.role === "user"
                        ? "ml-6 bg-emerald-600 text-white"
                        : "mr-4 bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-slate-100"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
            )}

            {isAsking && (
              <p
                className="text-base font-medium text-emerald-700 dark:text-emerald-300"
                aria-live="polite"
              >
                {dict.result.chatLoading}
              </p>
            )}

            {chatError && (
              <p
                className="text-base font-medium text-rose-700 dark:text-rose-400"
                role="alert"
              >
                {chatError}
              </p>
            )}

            <form
              data-print-hide="true"
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendQuestion(questionInput);
              }}
              className="flex gap-2.5 pt-1"
            >
              <label htmlFor="follow-up-question" className="sr-only">
                {dict.result.chatPlaceholder}
              </label>
              <input
                id="follow-up-question"
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                maxLength={250}
                placeholder={dict.result.chatPlaceholder}
                className="min-h-[50px] flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100 dark:border-white/15 dark:bg-white/5 dark:text-[#e8efe9] dark:placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={isAsking || !questionInput.trim()}
                aria-label={dict.result.chatSendLabel}
                className="inline-flex min-h-[50px] min-w-[54px] shrink-0 items-center justify-center rounded-2xl bg-emerald-600 px-4 text-white transition-colors hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

interface ResultStickyBarProps {
  lang: AppLanguage;
  diagnosis: PlantDiagnosis;
  savedPlantId?: string;
  isSpeaking: boolean;
  shareFeedback: string;
  reminderSaved: boolean;
  onToggleSpeech: () => void;
  onDownloadReminder: () => void;
  onShareText: () => void;
  onOpenSaveSheet: () => void;
  onOpenGardenPlant: (plantId: string) => void;
  onBackHome: () => void;
}

export const ResultStickyBar: React.FC<ResultStickyBarProps> = ({
  lang,
  diagnosis,
  savedPlantId,
  isSpeaking,
  shareFeedback,
  reminderSaved,
  onToggleSpeech,
  onDownloadReminder,
  onShareText,
  onOpenSaveSheet,
  onOpenGardenPlant,
  onBackHome,
}) => {
  const dict = getTranslations(lang);

  if (!diagnosis.isPlant) {
    return null;
  }

  return (
    <div
      data-testid="result-sticky-bar"
      data-print-hide="true"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[720px] -translate-x-1/2 border-t border-slate-200 bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.08)] backdrop-blur-md space-y-1.5 lg:hidden dark:border-white/10 dark:bg-[#18201c]/95"
    >
      {(shareFeedback || reminderSaved) && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 px-3 py-1 text-center text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
        >
          {shareFeedback || dict.result.reminderDownloaded}
        </p>
      )}

      {/* Row 1: Save to Kebunku + Periksa Lagi */}
      <div className="grid grid-cols-2 gap-1.5">
        {savedPlantId ? (
          <button
            type="button"
            onClick={() => onOpenGardenPlant(savedPlantId)}
            aria-label={dict.result.viewInGardenBtn}
            className="flex min-h-[48px] items-center justify-center rounded-2xl bg-emerald-600 px-2.5 py-2 text-[13px] sm:text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <span className="truncate">{dict.result.viewInGardenBtn}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenSaveSheet}
            aria-label={dict.result.saveToGardenBtn}
            data-testid="save-to-garden-button"
            className="flex min-h-[48px] items-center justify-center gap-1 rounded-2xl bg-emerald-600 px-2 py-2 text-[13px] sm:text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <Plus className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {dict.result.saveToGardenBtn.replace(/^➕\s*/, "")}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onBackHome}
          aria-label={dict.result.scanAnotherBtn}
          className="flex min-h-[48px] items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[13px] sm:text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <span className="whitespace-nowrap">{dict.result.scanAnotherBtn}</span>
        </button>
      </div>

      {/* Row 2: 🔊 Bacakan · 🔔 Ingatkan · 📤 Bagikan */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={onToggleSpeech}
          aria-label={isSpeaking ? dict.result.stopReadingBtn : dict.result.readAloudBtn}
          data-testid="sticky-read-aloud"
          className={`flex min-h-[48px] items-center justify-center rounded-2xl border px-1.5 py-2 text-[13px] sm:text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
            isSpeaking
              ? "border-slate-900 bg-slate-900 text-white dark:border-emerald-500 dark:bg-emerald-700"
              : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
          }`}
        >
          <span className="whitespace-nowrap">
            {isSpeaking ? dict.result.stopReadingBtn : dict.result.readAloudBtn}
          </span>
        </button>

        <button
          type="button"
          onClick={onDownloadReminder}
          aria-label={dict.result.remindMeBtn}
          data-testid="sticky-remind-button"
          className="flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-1.5 py-2 text-[13px] sm:text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span className="whitespace-nowrap">{dict.result.remindMeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onShareText}
          aria-label={dict.result.shareBtn}
          data-testid="sticky-share-button"
          className="flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-1.5 py-2 text-[13px] sm:text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span className="whitespace-nowrap">{dict.result.shareBtn}</span>
        </button>
      </div>
    </div>
  );
};
