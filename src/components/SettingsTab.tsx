import React, { useRef, useState } from "react";
import {
  Award,
  Clock,
  Download,
  Globe,
  Info,
  Lock,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type {
  AppSettings,
  GardenPlant,
  HistoryItem,
  UserProgress,
  WishlistPlant,
} from "../types/plant";
import {
  ACHIEVEMENTS,
  parseAndValidateBackupJson,
  toLocalDateKey,
  type BackupBundle,
} from "../utils/gardenLogic";
import { AchievementGlyph } from "./AppIcons";

interface SettingsTabProps {
  settings: AppSettings;
  progress: UserProgress;
  gardenPlants: GardenPlant[];
  history: HistoryItem[];
  wishlist: WishlistPlant[];
  onUpdateSettings: (next: AppSettings) => void;
  onRestoreBackup: (bundle: BackupBundle) => void;
  onDeleteAllData: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  progress,
  gardenPlants,
  history,
  wishlist,
  onUpdateSettings,
  onRestoreBackup,
  onDeleteAllData,
}) => {
  const dict = getTranslations(settings.language);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [dataFeedback, setDataFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [showResetSheet, setShowResetSheet] = useState(false);

  const unlockedSet = new Set(progress.unlockedAchievements);

  const handleDownloadBackup = () => {
    const bundle: BackupBundle = {
      version: 1,
      exportedAt: Date.now(),
      garden: gardenPlants,
      history,
      settings,
      progress,
      wishlist,
    };

    const json = JSON.stringify(bundle, null, 2);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dokter-tanaman-cadangan-${toLocalDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDataFeedback({
      type: "ok",
      text: dict.settings.backupDownloaded,
    });
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const validated = parseAndValidateBackupJson(text);
      onRestoreBackup(validated);
      setDataFeedback({
        type: "ok",
        text: dict.settings.restoreSuccess(
          validated.garden.length,
          validated.history.length
        ),
      });
    } catch {
      setDataFeedback({
        type: "err",
        text: dict.settings.restoreInvalid,
      });
    }
  };

  return (
    <div className="space-y-6" data-testid="settings-tab">
      <header className="px-1 pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {dict.settings.title}
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
        {/* Column 1: Bahasa, Suara, Jam Pengingat & Cadangan Data */}
        <div className="space-y-6">
          <section
            aria-labelledby="accessibility-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-5"
          >
            <h2
              id="accessibility-heading"
              className="text-xl font-bold text-slate-900"
            >
              {dict.settings.accessibilityHeading}
            </h2>

            {/* Bahasa: Indonesia | English | Jawa */}
            <div className="space-y-2.5">
              <p className="flex items-center gap-2 text-base font-semibold text-slate-800">
                <Globe className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>{dict.settings.languageLabel}</span>
              </p>
              <div
                className="grid grid-cols-3 gap-2"
                role="group"
                aria-label={dict.settings.languageLabel}
                data-testid="language-selector"
              >
                {dict.settings.languageOptions.map((opt) => {
                  const active = settings.language === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      aria-label={opt.label}
                      data-testid={`lang-btn-${opt.value}`}
                      onClick={() =>
                        onUpdateSettings({ ...settings, language: opt.value })
                      }
                      className={`min-h-[48px] rounded-2xl border px-2 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kecepatan suara bacakan */}
            <div className="space-y-2.5">
              <p className="flex items-center gap-2 text-base font-semibold text-slate-800">
                <Volume2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>{dict.settings.speechSpeedLabel}</span>
              </p>
              <div
                className="grid grid-cols-2 gap-2.5"
                role="group"
                aria-label={dict.settings.speechSpeedLabel}
              >
                {dict.settings.speechSpeedOptions.map((opt) => {
                  const active = settings.speechSpeed === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      aria-label={opt.label}
                      onClick={() =>
                        onUpdateSettings({ ...settings, speechSpeed: opt.value })
                      }
                      className={`min-h-[48px] rounded-2xl border px-4 py-2 text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Default reminder hour */}
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="reminder-time-input"
                className="flex items-center gap-2 text-base font-semibold text-slate-800"
              >
                <Clock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>{dict.settings.reminderTimeLabel}</span>
              </label>
              <input
                id="reminder-time-input"
                type="time"
                value={settings.reminderTime}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    reminderTime: e.target.value || "07:00",
                  })
                }
                className="min-h-[48px] rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-base font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
              />
            </div>
          </section>

          {/* Data */}
          <section
            aria-labelledby="data-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-3"
          >
            <h2
              id="data-heading"
              className="text-xl font-bold text-slate-900"
            >
              {dict.settings.dataHeading}
            </h2>

            <input
              ref={restoreInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreFile}
              tabIndex={-1}
              aria-hidden="true"
              data-testid="restore-file-input"
              className="hidden"
            />

            {dataFeedback && (
              <p
                role="status"
                className={`rounded-2xl px-4 py-3 text-base font-semibold ${
                  dataFeedback.type === "ok"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-800"
                }`}
              >
                {dataFeedback.text}
              </p>
            )}

            <button
              type="button"
              onClick={handleDownloadBackup}
              aria-label={dict.settings.downloadBackupBtn}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-base font-bold text-emerald-950 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
            >
              <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{dict.settings.downloadBackupBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              aria-label={dict.settings.restoreBackupBtn}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-bold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
            >
              <Upload className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{dict.settings.restoreBackupBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetSheet(true)}
              aria-label={dict.settings.deleteAllBtn}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-base font-bold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
            >
              <Trash2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{dict.settings.deleteAllBtn}</span>
            </button>
          </section>
        </div>

        {/* Column 2: Pencapaian & Tentang */}
        <div className="space-y-6">
          <section
            aria-labelledby="achievements-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4"
            data-testid="achievements-section"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="achievements-heading"
                className="flex items-center gap-2 text-xl font-bold text-slate-900"
              >
                <Award className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <span>{dict.settings.achievementsHeading}</span>
              </h2>
              <span className="text-sm font-semibold text-emerald-800 tabular-nums">
                {dict.settings.achievementsUnlockedCount(
                  unlockedSet.size,
                  ACHIEVEMENTS.length
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {ACHIEVEMENTS.map((badge) => {
                const unlocked = unlockedSet.has(badge.id);
                const localized = dict.settings.achievements[badge.id];
                return (
                  <div
                    key={badge.id}
                    data-unlocked={unlocked ? "true" : "false"}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3.5 transition-colors ${
                      unlocked
                        ? "border-emerald-200 bg-emerald-50/70 text-slate-900"
                        : "border-slate-200 bg-slate-50 text-slate-400"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        unlocked
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-slate-200/80 text-slate-500"
                      }`}
                      aria-hidden="true"
                    >
                      <AchievementGlyph id={badge.id} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-base font-bold ${
                          unlocked ? "text-emerald-950" : "text-slate-600"
                        }`}
                      >
                        {localized.title}
                      </p>
                      <p
                        className={`text-sm ${
                          unlocked ? "text-emerald-800" : "text-slate-500"
                        }`}
                      >
                        {localized.description}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        unlocked ? "text-emerald-700" : "text-slate-400"
                      }`}
                    >
                      {unlocked ? dict.settings.unlockedText : dict.settings.lockedText}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            aria-labelledby="about-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-3"
          >
            <h2
              id="about-heading"
              className="flex items-center gap-2 text-xl font-bold text-slate-900"
            >
              <Info className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <span>{dict.settings.aboutHeading}</span>
            </h2>
            <p className="text-base leading-relaxed text-slate-700">
              {dict.settings.aboutDesc}
            </p>
            <div className="flex items-start gap-2.5 rounded-2xl bg-emerald-50/80 px-3.5 py-2.5 text-sm font-semibold text-emerald-950">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{dict.settings.aboutPrivacy}</span>
            </div>
            <p className="text-sm text-slate-500">
              {dict.settings.aboutDisclaimer}
            </p>
            <p className="text-sm font-medium text-emerald-800">
              {dict.settings.aboutCredit}
            </p>
          </section>
        </div>
      </div>

      {/* Confirm Delete All Data Sheet/Modal */}
      {showResetSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-all-title"
          data-testid="reset-all-sheet"
        >
          <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4 md:rounded-3xl">
            <div
              className="mx-auto h-1.5 w-10 rounded-full bg-slate-300 md:hidden"
              aria-hidden="true"
            />
            <h3 id="reset-all-title" className="text-xl font-bold text-slate-900">
              {dict.settings.deleteAllConfirmTitle}
            </h3>
            <p className="text-base text-slate-600">
              {dict.settings.deleteAllConfirmDesc}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetSheet(false)}
                aria-label={dict.detail.cancelBtn}
                className="min-h-[52px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                {dict.detail.cancelBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetSheet(false);
                  onDeleteAllData();
                  setDataFeedback({
                    type: "ok",
                    text: dict.settings.deleteAllSuccess,
                  });
                }}
                aria-label={dict.settings.deleteAllConfirmBtn}
                className="min-h-[52px] rounded-2xl bg-rose-600 px-4 py-3 text-base font-bold text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300"
              >
                {dict.settings.deleteAllConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
