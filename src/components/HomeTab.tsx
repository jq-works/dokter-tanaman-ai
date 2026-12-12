import React, { useState } from "react";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CloudRain,
  Download,
  Droplets,
  Flame,
  MapPin,
  RefreshCw,
  Smartphone,
  Sparkles,
  Stethoscope,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { getTranslations } from "../i18n/translations";
import { getWeatherIconAndLabel } from "../services/weatherService";
import type {
  AppLanguage,
  DailyTask,
  GardenPlant,
  HistoryItem,
  PlantStatus,
  UserProgress,
  WeatherAdvice,
  WeatherData,
} from "../types/plant";
import {
  calculateStreak,
  formatIndonesianDate,
  getGreetingByHour,
  getLatestCheck,
  getWeatherAdvice,
  getWeeklyDots,
} from "../utils/gardenLogic";
import { formatRelativeTime } from "../utils/plantLogic";
import { DailyTaskGlyph, WeatherGlyph } from "./AppIcons";

interface HomeTabProps {
  lang: AppLanguage;
  gardenPlants: GardenPlant[];
  dailyTasks: DailyTask[];
  progress: UserProgress;
  history: HistoryItem[];
  weather: WeatherData | null;
  weatherLoading: boolean;
  weatherError: string;
  showCityInput: boolean;
  showPwaBanner: boolean;
  pwaCanInstall: boolean;
  pwaIsIOS: boolean;
  onInstallPwa: () => void;
  onDismissPwaBanner: () => void;
  onRequestLocationWeather: () => void;
  onSearchCityWeather: (cityName: string) => void;
  onOpenCityInput: () => void;
  onToggleTask: (task: DailyTask) => void;
  onStartScan: (targetPlantId?: string) => void;
  onSelectHistory: (item: HistoryItem) => void;
  onRecheckHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onOpenPlantDetail: (plantId: string) => void;
}

function AdviceIcon({ tone }: { tone: WeatherAdvice["tone"] }) {
  switch (tone) {
    case "rain":
      return <CloudRain className="h-5 w-5 shrink-0 text-sky-700" aria-hidden="true" />;
    case "humidity":
      return <Droplets className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />;
    case "heat":
      return <Sun className="h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />;
    case "good":
    default:
      return <Sparkles className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />;
  }
}

export const HomeTab: React.FC<HomeTabProps> = ({
  lang,
  gardenPlants,
  dailyTasks,
  progress,
  history,
  weather,
  weatherLoading,
  weatherError,
  showCityInput,
  showPwaBanner,
  pwaCanInstall,
  pwaIsIOS,
  onInstallPwa,
  onDismissPwaBanner,
  onRequestLocationWeather,
  onSearchCityWeather,
  onOpenCityInput,
  onToggleTask,
  onStartScan,
  onSelectHistory,
  onRecheckHistory,
  onClearHistory,
  onOpenPlantDetail,
}) => {
  const dict = getTranslations(lang);
  const [cityQuery, setCityQuery] = useState("");
  const now = new Date();
  const greeting = getGreetingByHour(now, lang);
  const dateLabel = formatIndonesianDate(now, lang);
  const streak = calculateStreak(progress.activityDates, now);
  const weeklyDots = getWeeklyDots(progress.activityDates, now, lang);
  const weatherAdvice = weather ? getWeatherAdvice(weather, lang) : [];
  const weatherVisual = weather
    ? getWeatherIconAndLabel(weather.weatherCode, lang)
    : null;

  const attentionPlants = gardenPlants.filter((plant) => {
    const latest = getLatestCheck(plant);
    return latest && (latest.status === "perhatian" || latest.status === "darurat");
  });

  const allTasksCompleted =
    gardenPlants.length > 0 &&
    dailyTasks.length > 0 &&
    dailyTasks.every((t) => t.completedToday);
  const noTasksDueToday = gardenPlants.length > 0 && dailyTasks.length === 0;

  const getStatusDotStyle = (status: PlantStatus) => {
    switch (status) {
      case "sehat":
        return { dotClass: "bg-emerald-500", label: dict.garden.statusShort.sehat };
      case "perhatian":
        return { dotClass: "bg-amber-400", label: dict.garden.statusShort.perhatian };
      case "darurat":
        return { dotClass: "bg-rose-500", label: dict.garden.statusShort.darurat };
    }
  };

  return (
    <div className="space-y-6" data-testid="home-tab">
      {/* 1. Time-based greeting + date */}
      <header className="px-1 pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {greeting}
        </h1>
        <p className="mt-1 text-base text-slate-600">{dateLabel}</p>
      </header>

      {/* Optional dismissible-once PWA Install Banner */}
      {showPwaBanner && (pwaCanInstall || pwaIsIOS) && (
        <section
          data-testid="pwa-install-banner"
          className="flex items-start justify-between gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="flex items-center gap-2 text-base font-bold text-emerald-950">
              <Smartphone className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{dict.pwa.bannerTitle}</span>
            </p>
            <p className="text-sm text-emerald-900">
              {pwaCanInstall ? dict.pwa.bannerDesc : dict.pwa.iosGuide}
            </p>
            {pwaCanInstall && (
              <button
                type="button"
                onClick={onInstallPwa}
                aria-label={dict.pwa.installBtn}
                className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{dict.pwa.installBtn}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onDismissPwaBanner}
            aria-label={dict.pwa.dismissLabel}
            data-testid="pwa-dismiss-button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-emerald-800 hover:bg-emerald-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* 12-col Desktop Grid: Left (Tasks + Attention) | Right (Weather + Streak) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Weather & Advice */}
        <div className="space-y-6 lg:col-span-5 lg:order-2">
          {/* Cuaca & Saran Hari Ini */}
          <section
            aria-label={dict.weather.rainLabel}
            className="space-y-3"
            data-testid="weather-section"
          >
            {weatherLoading ? (
              <div
                className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-3"
                data-testid="weather-skeleton"
                aria-busy="true"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="h-7 w-1/2 animate-pulse rounded-xl bg-slate-200" />
                  <div className="h-8 w-16 animate-pulse rounded-xl bg-slate-200" />
                </div>
                <div className="h-4 w-3/4 animate-pulse rounded-lg bg-slate-200" />
              </div>
            ) : weather && !showCityInput ? (
              <>
                <div
                  className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sky-200/80 space-y-3"
                  data-testid="weather-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700"
                        aria-hidden="true"
                      >
                        {weatherVisual && (
                          <WeatherGlyph iconKey={weatherVisual.iconKey} className="h-7 w-7" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                            {weather.temperature}°C
                          </span>
                          <span className="truncate text-sm font-semibold text-slate-600">
                            {weather.locationName}
                          </span>
                        </div>
                        <p className="text-base font-medium text-slate-700">
                          {dict.weather.rainLabel} {weather.rainChance}% ·{" "}
                          {dict.weather.humidityLabel} {weather.humidity}% ·{" "}
                          {dict.weather.uvLabel} {weather.uvIndex}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenCityInput}
                      aria-label={dict.weather.changeLocation}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-2xl px-2.5 py-1.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      <span>{dict.weather.changeLocation}</span>
                    </button>
                  </div>
                </div>

                {weatherAdvice.length > 0 && (
                  <div className="space-y-2" data-testid="weather-advice-list">
                    {weatherAdvice.map((item) => {
                      const toneClass =
                        item.tone === "rain"
                          ? "border-sky-200 bg-sky-50/90 text-sky-950"
                          : item.tone === "humidity"
                          ? "border-amber-200 bg-amber-50/90 text-amber-950"
                          : item.tone === "heat"
                          ? "border-orange-200 bg-orange-50/90 text-orange-950"
                          : "border-emerald-200 bg-emerald-50/90 text-emerald-950";
                      return (
                        <div
                          key={item.id}
                          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-base font-semibold leading-snug ${toneClass}`}
                        >
                          <AdviceIcon tone={item.tone} />
                          <span>{item.text}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-3">
                {!showCityInput ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={onRequestLocationWeather}
                      aria-label={dict.weather.requestBtn}
                      data-testid="request-weather-button"
                      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-base font-bold text-emerald-950 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
                    >
                      <MapPin className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <span className="truncate">{dict.weather.requestBtn}</span>
                    </button>
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={onOpenCityInput}
                        aria-label={dict.weather.manualCityLink}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        {dict.weather.manualCityLink}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onSearchCityWeather(cityQuery);
                    }}
                    className="space-y-3"
                    data-testid="city-weather-form"
                  >
                    <p className="text-base font-semibold text-slate-800">
                      {dict.weather.cityPrompt}
                    </p>
                    {weatherError && (
                      <p className="text-sm font-semibold text-rose-700" role="alert">
                        {weatherError}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <label htmlFor="city-weather-input" className="sr-only">
                        {dict.weather.cityPlaceholder}
                      </label>
                      <input
                        id="city-weather-input"
                        type="text"
                        value={cityQuery}
                        onChange={(e) => setCityQuery(e.target.value)}
                        placeholder={dict.weather.cityPlaceholder}
                        className="min-h-[48px] min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
                      />
                      <button
                        type="submit"
                        disabled={!cityQuery.trim()}
                        aria-label={dict.weather.checkBtn}
                        className="min-h-[48px] shrink-0 rounded-2xl bg-emerald-600 px-4 py-2 text-base font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
                      >
                        {dict.weather.checkBtn}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={onRequestLocationWeather}
                        aria-label={dict.weather.useMyLocation}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{dict.weather.useMyLocation}</span>
                      </button>
                    </div>
                  </form>
                )}
                {!showCityInput && weatherError && (
                  <p className="text-center text-sm font-semibold text-rose-700" role="alert">
                    {weatherError}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Streak Merawat */}
          <section
            aria-labelledby="streak-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4"
            data-testid="streak-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="streak-heading" className="text-lg font-bold text-slate-900">
                  {dict.home.streakHeading}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-emerald-800">
                  <Flame className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{dict.home.streakDaysText(streak)}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {weeklyDots.map((dot) => (
                <div key={dot.dateKey} className="flex flex-col items-center gap-1.5">
                  <div
                    aria-label={`${dot.label}: ${
                      dot.active ? dict.home.streakDotActive : dict.home.streakDotPending
                    }`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                      dot.active
                        ? "bg-emerald-600 text-white"
                        : dot.isToday
                        ? "border-2 border-emerald-500 bg-emerald-50 text-emerald-800"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {dot.active ? <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" /> : ""}
                  </div>
                  <span
                    className={`text-xs ${
                      dot.isToday ? "font-bold text-emerald-800" : "text-slate-500"
                    }`}
                  >
                    {dot.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Left 7 columns on Desktop: Tasks + Attention + History */}
        <div className="space-y-6 lg:col-span-7 lg:order-1">
          {/* Tugas Hari Ini */}
          <section
            aria-labelledby="tasks-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="tasks-heading" className="text-xl font-bold text-slate-900">
                {dict.home.tasksHeading}
              </h2>
              {dailyTasks.length > 0 && (
                <span className="text-sm font-semibold text-emerald-700 tabular-nums">
                  {dict.home.tasksDoneCount(
                    dailyTasks.filter((t) => t.completedToday).length,
                    dailyTasks.length
                  )}
                </span>
              )}
            </div>

            {gardenPlants.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50/70 p-5 text-center space-y-3">
                <p className="text-base font-medium text-emerald-950">
                  {dict.home.emptyGardenPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => onStartScan()}
                  aria-label={dict.home.emptyGardenCta}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
                >
                  <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{dict.home.emptyGardenCta}</span>
                </button>
              </div>
            ) : allTasksCompleted || noTasksDueToday ? (
              <div
                className="rounded-2xl bg-emerald-50/70 p-5 text-center space-y-2"
                data-testid="all-tasks-done"
              >
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="text-lg font-bold text-emerald-900">
                  {dict.home.allTasksDoneTitle}
                </p>
                <p className="text-base text-emerald-800">
                  {dict.home.allTasksDoneDesc}
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5" data-testid="daily-tasks-list">
                {dailyTasks.map((task) => {
                  const iconColor =
                    task.type === "water"
                      ? "bg-sky-50 text-sky-700"
                      : task.type === "fertilize"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700";

                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.completedToday}
                        aria-label={`${task.label} - ${task.plantNickname}`}
                        onClick={() => onToggleTask(task)}
                        className={`flex min-h-[60px] w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 ${
                          task.completedToday
                            ? "border-emerald-200 bg-emerald-50/60"
                            : "border-slate-200 bg-slate-50/50 hover:bg-emerald-50/40"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${iconColor}`}
                          aria-hidden="true"
                        >
                          <DailyTaskGlyph type={task.type} className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-base font-bold ${
                              task.completedToday
                                ? "line-through text-slate-400"
                                : "text-slate-900"
                            }`}
                          >
                            {task.plantNickname}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-sm ${
                                task.completedToday ? "text-slate-400" : "text-slate-600"
                              }`}
                            >
                              {task.label}
                            </span>
                            {!task.completedToday && task.overdueDays > 0 && (
                              <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                                {dict.home.overdueDays(task.overdueDays)}
                              </span>
                            )}
                            {!task.completedToday && task.skipHint && (
                              <span
                                data-testid="rain-skip-badge"
                                className="rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800"
                              >
                                {task.skipHint}
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            task.completedToday
                              ? "bg-emerald-600 text-white"
                              : "border-2 border-emerald-500 bg-white text-transparent"
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="h-5 w-5 stroke-[3]" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Butuh Perhatian */}
          {attentionPlants.length > 0 && (
            <section
              aria-labelledby="attention-heading"
              className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-200 space-y-3"
              data-testid="attention-card"
            >
              <h2
                id="attention-heading"
                className="flex items-center gap-2 text-xl font-bold text-slate-900"
              >
                <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
                <span>{dict.home.attentionHeading}</span>
              </h2>
              <ul className="space-y-3">
                {attentionPlants.map((plant) => {
                  const latest = getLatestCheck(plant);
                  const isEmergency = latest?.status === "darurat";
                  return (
                    <li
                      key={plant.id}
                      className="flex items-center gap-3 rounded-2xl bg-amber-50/60 p-3 ring-1 ring-amber-200/70"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenPlantDetail(plant.id)}
                        aria-label={plant.nickname}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-xl"
                      >
                        <img
                          src={plant.thumbnail}
                          alt={plant.nickname}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-bold text-slate-900">
                            {plant.nickname}
                          </p>
                          <div
                            className={`mt-0.5 flex items-center gap-1.5 text-sm font-semibold ${
                              isEmergency ? "text-rose-700" : "text-amber-800"
                            }`}
                          >
                            <span
                              className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                                isEmergency ? "bg-rose-500" : "bg-amber-500"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {latest?.problem || dict.home.attentionFallbackProblem}
                            </span>
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartScan(plant.id)}
                        aria-label={`${dict.home.recheckBtn} ${plant.nickname}`}
                        className="min-h-[44px] shrink-0 whitespace-nowrap rounded-2xl bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
                      >
                        {dict.home.recheckBtn}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Pemeriksaan Terakhir */}
          <section aria-labelledby="history-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2
                id="history-heading"
                className="whitespace-nowrap text-lg font-bold text-slate-900 sm:text-xl"
              >
                {dict.home.historyHeading}
              </h2>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  aria-label={dict.home.clearHistoryBtn}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3 py-2 text-base font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{dict.home.clearHistoryBtn}</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div
                data-testid="empty-history-guide"
                className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4"
              >
                <p className="text-base font-bold text-slate-900">
                  {dict.home.emptyStepsTitle}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="flex flex-col items-center rounded-2xl bg-emerald-50/70 p-3.5 text-center space-y-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                      <Camera className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-bold text-emerald-950">
                      {dict.home.emptyStep1}
                    </p>
                  </div>
                  <div className="flex flex-col items-center rounded-2xl bg-amber-50/70 p-3.5 text-center space-y-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white">
                      <Stethoscope className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-bold text-amber-950">
                      {dict.home.emptyStep2}
                    </p>
                  </div>
                  <div className="flex flex-col items-center rounded-2xl bg-sky-50/70 p-3.5 text-center space-y-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-600 text-white">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-bold text-sky-950">
                      {dict.home.emptyStep3}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <ul
                className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                data-testid="history-list"
              >
                {history.map((item) => {
                  const statusInfo = getStatusDotStyle(item.diagnosis.status);
                  const relativeTime = formatRelativeTime(item.createdAt, Date.now(), lang);

                  return (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between gap-2 rounded-3xl bg-white p-3.5 shadow-sm ring-1 ring-emerald-950/8 transition-all duration-150 hover:ring-emerald-300 hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectHistory(item)}
                        aria-label={`${item.diagnosis.plantName}, ${statusInfo.label}, ${relativeTime}`}
                        className="flex w-full items-center gap-3.5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 rounded-2xl"
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.diagnosis.plantName}
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 shrink-0 rounded-2xl bg-emerald-50 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-lg font-bold text-slate-900">
                            {item.diagnosis.plantName || "Tanaman"}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-base text-slate-600">
                            <span
                              className={`inline-block h-3 w-3 shrink-0 rounded-full ${statusInfo.dotClass}`}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium">{statusInfo.label}</span>
                          </div>
                          <p className="mt-0.5 text-sm text-slate-500">
                            {relativeTime}
                          </p>
                        </div>
                        <ChevronRight
                          className="h-5 w-5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      </button>

                      <div className="flex justify-end border-t border-slate-100 pt-2">
                        <button
                          type="button"
                          onClick={() => onRecheckHistory(item)}
                          aria-label={`${dict.home.recheckBtn} ${item.diagnosis.plantName}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <Camera className="h-4 w-4" aria-hidden="true" />
                          <span>{dict.home.recheckBtn}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
