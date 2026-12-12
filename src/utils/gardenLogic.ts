import { getTranslations } from "../i18n/translations.ts";
import type {
  AchievementId,
  AppLanguage,
  AppSettings,
  CarePlan,
  DailyTask,
  GardenCheckRecord,
  GardenLocation,
  GardenNote,
  GardenPlant,
  HistoryItem,
  LearnProblemDetail,
  PlantDifficulty,
  PlantRecommendation,
  PlantStatus,
  ThemeMode,
  UserProgress,
  WeatherAdvice,
  WeatherData,
  WishlistPlant,
} from "../types/plant.ts";
import { normalizeDiagnosis, sanitizeHistoryList } from "./plantLogic.ts";

const DAY_MS = 86_400_000;

export const VALID_LOCATIONS: GardenLocation[] = [
  "Dalam ruangan",
  "Teras",
  "Halaman",
  "Balkon",
];

export interface AchievementDefinition {
  id: AchievementId;
  icon: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "first_scan",
    icon: "🌱",
    title: "Langkah Pertama",
    description: "Lakukan scan tanaman pertama",
  },
  {
    id: "three_plants",
    icon: "🪴",
    title: "Punya Kebun",
    description: "Simpan 3 tanaman ke Kebunku",
  },
  {
    id: "water_seven",
    icon: "💧",
    title: "Rajin Menyiram",
    description: "Centang siram sebanyak 7 kali",
  },
  {
    id: "streak_seven",
    icon: "🔥",
    title: "Seminggu Setia",
    description: "Capai streak merawat 7 hari",
  },
  {
    id: "plant_healer",
    icon: "🩺",
    title: "Penyelamat Tanaman",
    description: "Tanaman membaik setelah periksa ulang",
  },
];

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function startOfLocalDay(timestamp: number): number {
  const d = new Date(timestamp);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function addDaysToTimestamp(timestamp: number, days: number): number {
  const d = new Date(timestamp);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

export function getGreetingByHour(
  date: Date = new Date(),
  lang: AppLanguage = "id"
): string {
  const dict = getTranslations(lang);
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return dict.greetings.morning;
  if (hour >= 11 && hour < 15) return dict.greetings.afternoon;
  if (hour >= 15 && hour < 18) return dict.greetings.evening;
  return dict.greetings.night;
}

export function formatIndonesianDate(
  date: Date = new Date(),
  lang: AppLanguage = "id"
): string {
  try {
    const locale = lang === "en" ? "en-US" : "id-ID";
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return toLocalDateKey(date);
  }
}

export function formatShortIndonesianDate(
  timestamp: number,
  lang: AppLanguage = "id"
): string {
  try {
    const locale = lang === "en" ? "en-US" : "id-ID";
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(timestamp));
  } catch {
    return toLocalDateKey(new Date(timestamp));
  }
}

export function formatNextScheduleDate(
  targetTimestamp: number,
  now: number = Date.now(),
  lang: AppLanguage = "id"
): string {
  const dict = getTranslations(lang);
  const todayStart = startOfLocalDay(now);
  const targetStart = startOfLocalDay(targetTimestamp);
  const diffDays = Math.round((targetStart - todayStart) / DAY_MS);

  if (diffDays < 0) {
    return dict.detail.overdueLabel(Math.abs(diffDays));
  }
  if (diffDays === 0) {
    return dict.detail.todayLabel;
  }
  if (diffDays === 1) {
    return dict.detail.tomorrowLabel;
  }
  return formatShortIndonesianDate(targetTimestamp, lang);
}

export function normalizeCarePlan(raw: unknown): CarePlan {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const rawWater =
    typeof obj.wateringEveryDays === "number" && Number.isFinite(obj.wateringEveryDays)
      ? Math.round(obj.wateringEveryDays)
      : 2;
  const rawFertilize =
    typeof obj.fertilizeEveryDays === "number" && Number.isFinite(obj.fertilizeEveryDays)
      ? Math.round(obj.fertilizeEveryDays)
      : 14;

  const tips = Array.isArray(obj.tips)
    ? obj.tips
        .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        .map((t) => t.trim())
        .slice(0, 2)
    : [];

  return {
    wateringEveryDays: Math.max(1, Math.min(30, rawWater)),
    fertilizeEveryDays: Math.max(3, Math.min(60, rawFertilize)),
    sunlight:
      typeof obj.sunlight === "string" && obj.sunlight.trim()
        ? obj.sunlight.trim()
        : "Cahaya terang tidak langsung",
    tips:
      tips.length > 0
        ? tips
        : [
            "Cek kelembapan tanah dengan jari sebelum menyiram.",
            "Pastikan pot memiliki lubang pembuangan air yang lancar.",
          ],
  };
}

export function getLatestCheck(plant: GardenPlant): GardenCheckRecord | undefined {
  if (!plant.checks || plant.checks.length === 0) return undefined;
  return [...plant.checks].sort((a, b) => b.date - a.date)[0];
}

export function getStatusSeverity(status: PlantStatus): number {
  switch (status) {
    case "sehat":
      return 0;
    case "perhatian":
      return 1;
    case "darurat":
      return 2;
  }
}

export type ProgressBadgeKind = "initial" | "improved" | "stable" | "worsened";

export function compareCheckProgress(
  currentStatus: PlantStatus,
  previousStatus?: PlantStatus,
  lang: AppLanguage = "id"
): { kind: ProgressBadgeKind; label: string } {
  const dict = getTranslations(lang);
  if (!previousStatus) {
    return { kind: "initial", label: dict.detail.timelineInitial };
  }
  const curr = getStatusSeverity(currentStatus);
  const prev = getStatusSeverity(previousStatus);

  if (curr < prev) {
    return { kind: "improved", label: dict.detail.timelineImproved };
  }
  if (curr > prev) {
    return { kind: "worsened", label: dict.detail.timelineWorsened };
  }
  return { kind: "stable", label: dict.detail.timelineStable };
}

export function computeGardenSummary(plants: GardenPlant[]): {
  total: number;
  sehat: number;
  perhatian: number;
  darurat: number;
} {
  let sehat = 0;
  let perhatian = 0;
  let darurat = 0;

  for (const plant of plants) {
    const latest = getLatestCheck(plant);
    const status = latest?.status ?? "sehat";
    if (status === "sehat") sehat++;
    else if (status === "perhatian") perhatian++;
    else darurat++;
  }

  return { total: plants.length, sehat, perhatian, darurat };
}

export function getPlantNextSummaryText(
  plant: GardenPlant,
  now: number = Date.now(),
  lang: AppLanguage = "id"
): string {
  const dict = getTranslations(lang);
  const todayStart = startOfLocalDay(now);
  const nextWater = addDaysToTimestamp(plant.lastWateredAt, plant.carePlan.wateringEveryDays);
  const waterDiff = Math.round((startOfLocalDay(nextWater) - todayStart) / DAY_MS);

  const latest = getLatestCheck(plant);
  if (latest && latest.recheckDays > 0) {
    const nextRecheck = addDaysToTimestamp(latest.date, latest.recheckDays);
    const recheckDiff = Math.round((startOfLocalDay(nextRecheck) - todayStart) / DAY_MS);
    if (recheckDiff <= 0 && latest.status !== "sehat") {
      return recheckDiff === 0
        ? dict.garden.nextSummary.recheckToday
        : dict.garden.nextSummary.recheckOverdue(Math.abs(recheckDiff));
    }
  }

  if (waterDiff < 0) return dict.garden.nextSummary.waterOverdue(Math.abs(waterDiff));
  if (waterDiff === 0) return dict.garden.nextSummary.waterToday;
  if (waterDiff === 1) return dict.garden.nextSummary.waterTomorrow;
  return dict.garden.nextSummary.waterInDays(waterDiff);
}

export function isRainPredicted(weather: WeatherData | null | undefined): boolean {
  return Boolean(weather && weather.rainChance >= 60);
}

export function getWeatherAdvice(
  weather: WeatherData,
  lang: AppLanguage = "id"
): WeatherAdvice[] {
  const dict = getTranslations(lang);
  const list: WeatherAdvice[] = [];

  if (weather.rainChance >= 60) {
    list.push({
      id: "rain",
      tone: "rain",
      text: dict.weather.adviceRain,
    });
  }
  if (weather.humidity >= 85) {
    list.push({
      id: "humidity",
      tone: "humidity",
      text: dict.weather.adviceHumidity,
    });
  }
  if (weather.temperature >= 33 || weather.uvIndex >= 8) {
    list.push({
      id: "heat",
      tone: "heat",
      text: dict.weather.adviceHeat,
    });
  }

  if (list.length === 0) {
    list.push({
      id: "good",
      tone: "good",
      text: dict.weather.adviceGood,
    });
  }

  return list.slice(0, 2);
}

export function generateDailyTasks(
  plants: GardenPlant[],
  progress: UserProgress,
  now: number = Date.now(),
  rainPredicted: boolean = false,
  lang: AppLanguage = "id"
): DailyTask[] {
  const dict = getTranslations(lang);
  const todayKey = toLocalDateKey(new Date(now));
  const todayStart = startOfLocalDay(now);
  const completedRechecks = new Set(progress.completedRechecksByDay[todayKey] ?? []);
  const tasks: DailyTask[] = [];

  for (const plant of plants) {
    const addedToday = startOfLocalDay(plant.addedAt) === todayStart;
    const isOutdoor = plant.location === "Teras" || plant.location === "Halaman";

    // 1. Watering task
    const nextWaterDay = addDaysToTimestamp(
      plant.lastWateredAt,
      plant.carePlan.wateringEveryDays
    );
    const waterDoneToday =
      startOfLocalDay(plant.lastWateredAt) === todayStart &&
      (!addedToday || plant.lastWateredAt > plant.addedAt + 1000);
    const waterDiff = Math.round((todayStart - nextWaterDay) / DAY_MS);
    if (waterDoneToday || waterDiff >= 0) {
      tasks.push({
        id: `${plant.id}:water`,
        plantId: plant.id,
        plantNickname: plant.nickname,
        type: "water",
        label: dict.home.taskWater,
        icon: "💧",
        overdueDays: waterDoneToday ? 0 : Math.max(0, waterDiff),
        completedToday: waterDoneToday,
        skipHint:
          rainPredicted && isOutdoor && !waterDoneToday
            ? dict.weather.rainSkipBadge
            : undefined,
      });
    }

    // 2. Fertilize task
    const nextFertDay = addDaysToTimestamp(
      plant.lastFertilizedAt,
      plant.carePlan.fertilizeEveryDays
    );
    const fertDoneToday =
      startOfLocalDay(plant.lastFertilizedAt) === todayStart &&
      (!addedToday || plant.lastFertilizedAt > plant.addedAt + 1000);
    const fertDiff = Math.round((todayStart - nextFertDay) / DAY_MS);
    if (fertDoneToday || fertDiff >= 0) {
      tasks.push({
        id: `${plant.id}:fertilize`,
        plantId: plant.id,
        plantNickname: plant.nickname,
        type: "fertilize",
        label: dict.home.taskFertilize,
        icon: "🌱",
        overdueDays: fertDoneToday ? 0 : Math.max(0, fertDiff),
        completedToday: fertDoneToday,
      });
    }

    // 3. Recheck task from latest scan recheckDays
    const latest = getLatestCheck(plant);
    if (latest && latest.recheckDays > 0) {
      const nextRecheckDay = addDaysToTimestamp(latest.date, latest.recheckDays);
      const recheckDiff = Math.round((todayStart - nextRecheckDay) / DAY_MS);
      const recheckDoneToday = recheckDiff >= 0 && completedRechecks.has(plant.id);
      if (recheckDiff >= 0) {
        tasks.push({
          id: `${plant.id}:recheck`,
          plantId: plant.id,
          plantNickname: plant.nickname,
          type: "recheck",
          label: dict.home.taskRecheck,
          icon: "🔍",
          overdueDays: recheckDoneToday ? 0 : Math.max(0, recheckDiff),
          completedToday: recheckDoneToday,
        });
      }
    }
  }

  // Pending tasks first (most overdue first), then completed
  return tasks.sort((a, b) => {
    if (a.completedToday !== b.completedToday) {
      return a.completedToday ? 1 : -1;
    }
    return b.overdueDays - a.overdueDays;
  });
}

export function calculateStreak(
  activityDates: string[],
  now: Date = new Date()
): number {
  const uniqueDates = new Set(activityDates);
  if (uniqueDates.size === 0) return 0;

  const todayKey = toLocalDateKey(now);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  let cursor: Date;
  if (uniqueDates.has(todayKey)) {
    cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (uniqueDates.has(yesterdayKey)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (uniqueDates.has(toLocalDateKey(cursor))) {
    streak++;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  return streak;
}

export interface WeekDayDot {
  dateKey: string;
  label: string;
  active: boolean;
  isToday: boolean;
}

export function getWeeklyDots(
  activityDates: string[],
  now: Date = new Date(),
  lang: AppLanguage = "id"
): WeekDayDot[] {
  const weekdays = getTranslations(lang).home.weekdaysShort;
  const activeSet = new Set(activityDates);
  const todayKey = toLocalDateKey(now);
  const dayOfWeek = now.getDay();
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const dots: WeekDayDot[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offsetToMonday + i
    );
    const key = toLocalDateKey(d);
    dots.push({
      dateKey: key,
      label: weekdays[d.getDay()] ?? "",
      active: activeSet.has(key),
      isToday: key === todayKey,
    });
  }
  return dots;
}

export function evaluateAchievements(
  progress: UserProgress,
  gardenPlants: GardenPlant[],
  now: Date = new Date()
): { nextProgress: UserProgress; newlyUnlocked: AchievementId[] } {
  const currentUnlocked = new Set<AchievementId>(progress.unlockedAchievements);
  const currentStreak = calculateStreak(progress.activityDates, now);

  const shouldUnlock: Record<AchievementId, boolean> = {
    first_scan: progress.totalScans >= 1,
    three_plants: gardenPlants.length >= 3,
    water_seven: progress.wateringCount >= 7,
    streak_seven: currentStreak >= 7,
    plant_healer: progress.hasImprovedPlant,
  };

  const newlyUnlocked: AchievementId[] = [];
  (Object.keys(shouldUnlock) as AchievementId[]).forEach((id) => {
    if (shouldUnlock[id] && !currentUnlocked.has(id)) {
      currentUnlocked.add(id);
      newlyUnlocked.push(id);
    }
  });

  return {
    nextProgress: {
      ...progress,
      unlockedAchievements: Array.from(currentUnlocked),
    },
    newlyUnlocked,
  };
}

export function sanitizeGardenPlants(raw: unknown): GardenPlant[] {
  if (!Array.isArray(raw)) return [];
  const valid: GardenPlant[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id !== "string" ||
      typeof obj.nickname !== "string" ||
      typeof obj.plantName !== "string" ||
      typeof obj.thumbnail !== "string"
    ) {
      continue;
    }

    const location: GardenLocation = VALID_LOCATIONS.includes(
      obj.location as GardenLocation
    )
      ? (obj.location as GardenLocation)
      : "Teras";

    const addedAt =
      typeof obj.addedAt === "number" && Number.isFinite(obj.addedAt)
        ? obj.addedAt
        : Date.now();

    const rawChecks = Array.isArray(obj.checks) ? obj.checks : [];
    const checks: GardenCheckRecord[] = [];
    for (const c of rawChecks) {
      if (!c || typeof c !== "object") continue;
      const co = c as Record<string, unknown>;
      if (typeof co.id !== "string" || typeof co.date !== "number") continue;
      const diagnosis = normalizeDiagnosis(co.diagnosis);
      checks.push({
        id: co.id,
        date: co.date,
        thumbnail: typeof co.thumbnail === "string" ? co.thumbnail : obj.thumbnail,
        status: diagnosis.status,
        problem: typeof co.problem === "string" ? co.problem : diagnosis.problem,
        explanation:
          typeof co.explanation === "string" ? co.explanation : diagnosis.explanation,
        recheckDays:
          typeof co.recheckDays === "number" ? co.recheckDays : diagnosis.recheckDays,
        diagnosis,
      });
    }

    const rawNotes = Array.isArray(obj.notes) ? obj.notes : [];
    const notes: GardenNote[] = [];
    for (const n of rawNotes) {
      if (!n || typeof n !== "object") continue;
      const no = n as Record<string, unknown>;
      if (
        typeof no.id === "string" &&
        typeof no.date === "number" &&
        typeof no.text === "string" &&
        no.text.trim()
      ) {
        notes.push({
          id: no.id,
          date: no.date,
          text: no.text.trim(),
        });
      }
    }

    valid.push({
      id: obj.id,
      nickname: obj.nickname.trim() || obj.plantName.trim(),
      plantName: obj.plantName.trim(),
      latinName: typeof obj.latinName === "string" ? obj.latinName.trim() : "",
      thumbnail: obj.thumbnail,
      location,
      addedAt,
      checks,
      notes,
      carePlan: normalizeCarePlan(obj.carePlan),
      lastWateredAt:
        typeof obj.lastWateredAt === "number" && Number.isFinite(obj.lastWateredAt)
          ? obj.lastWateredAt
          : addedAt,
      lastFertilizedAt:
        typeof obj.lastFertilizedAt === "number" &&
        Number.isFinite(obj.lastFertilizedAt)
          ? obj.lastFertilizedAt
          : addedAt,
    });
  }

  return valid;
}

export function sanitizeSettings(raw: unknown): AppSettings {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const language: AppLanguage =
    obj.language === "id" || obj.language === "en" || obj.language === "jv"
      ? obj.language
      : "id";
  const theme: ThemeMode =
    obj.theme === "system" || obj.theme === "light" || obj.theme === "dark"
      ? obj.theme
      : "system";
  const speechSpeed =
    obj.speechSpeed === "slow" || obj.speechSpeed === "normal"
      ? obj.speechSpeed
      : "normal";
  const reminderTime =
    typeof obj.reminderTime === "string" &&
    /^([01]?\d|2[0-3]):([0-5]\d)$/.test(obj.reminderTime.trim())
      ? obj.reminderTime.trim()
      : "07:00";

  return { language, theme, speechSpeed, reminderTime };
}

export function sanitizeProgress(raw: unknown): UserProgress {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));

  const activityDates = Array.isArray(obj.activityDates)
    ? obj.activityDates.filter(
        (d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)
      )
    : [];

  const unlockedAchievements = Array.isArray(obj.unlockedAchievements)
    ? obj.unlockedAchievements.filter(
        (id): id is AchievementId =>
          typeof id === "string" && validIds.has(id as AchievementId)
      )
    : [];

  const completedRechecksByDay: Record<string, string[]> = {};
  if (obj.completedRechecksByDay && typeof obj.completedRechecksByDay === "object") {
    for (const [key, val] of Object.entries(
      obj.completedRechecksByDay as Record<string, unknown>
    )) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Array.isArray(val)) {
        completedRechecksByDay[key] = val.filter(
          (v): v is string => typeof v === "string"
        );
      }
    }
  }

  return {
    totalScans:
      typeof obj.totalScans === "number" && obj.totalScans >= 0
        ? Math.floor(obj.totalScans)
        : 0,
    wateringCount:
      typeof obj.wateringCount === "number" && obj.wateringCount >= 0
        ? Math.floor(obj.wateringCount)
        : 0,
    hasImprovedPlant: Boolean(obj.hasImprovedPlant),
    activityDates: Array.from(new Set(activityDates)),
    completedRechecksByDay,
    unlockedAchievements: Array.from(new Set(unlockedAchievements)),
  };
}

export function normalizeLearnDetail(raw: unknown): LearnProblemDetail {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const toList = (val: unknown, fallback: string[]): string[] => {
    if (!Array.isArray(val)) return fallback;
    const cleaned = val
      .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      .map((s) => s.trim())
      .slice(0, 6);
    return cleaned.length > 0 ? cleaned : fallback;
  };

  return {
    signs: toList(obj.signs, ["Perubahan warna atau bentuk pada daun atau batang."]),
    causes: toList(obj.causes, ["Ketidakseimbangan air, cahaya, atau serangan hama."]),
    solutions: toList(obj.solutions, ["Bersihkan bagian bermasalah dan cek kondisi tanah."]),
    prevention: toList(obj.prevention, ["Periksa kondisi daun secara berkala tiap 2-3 hari."]),
  };
}

export function normalizeRecommendations(raw: unknown): PlantRecommendation[] {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const validDiff: PlantDifficulty[] = ["Mudah", "Sedang", "Sulit"];

  const items: PlantRecommendation[] = [];
  for (const item of rawItems) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const name = typeof o.name === "string" ? o.name.trim() : "";
    if (!name) continue;
    const diff = validDiff.includes(o.difficulty as PlantDifficulty)
      ? (o.difficulty as PlantDifficulty)
      : "Mudah";
    items.push({
      name,
      latinName: typeof o.latinName === "string" ? o.latinName.trim() : "",
      reason:
        typeof o.reason === "string" && o.reason.trim()
          ? o.reason.trim()
          : "Cocok dengan kondisi rumah dan waktu merawatmu.",
      difficulty: diff,
      careSummary:
        typeof o.careSummary === "string" && o.careSummary.trim()
          ? o.careSummary.trim()
          : "Siram saat tanah atas mulai kering.",
    });
    if (items.length >= 4) break;
  }

  return items;
}

export function sanitizeWishlistPlants(raw: unknown): WishlistPlant[] {
  if (!Array.isArray(raw)) return [];
  const validDiff: PlantDifficulty[] = ["Mudah", "Sedang", "Sulit"];
  const list: WishlistPlant[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.name !== "string" || !o.name.trim()) {
      continue;
    }
    const diff = validDiff.includes(o.difficulty as PlantDifficulty)
      ? (o.difficulty as PlantDifficulty)
      : "Mudah";
    list.push({
      id: o.id,
      name: o.name.trim(),
      latinName: typeof o.latinName === "string" ? o.latinName.trim() : "",
      reason: typeof o.reason === "string" ? o.reason.trim() : "",
      difficulty: diff,
      careSummary: typeof o.careSummary === "string" ? o.careSummary.trim() : "",
      savedAt:
        typeof o.savedAt === "number" && Number.isFinite(o.savedAt)
          ? o.savedAt
          : Date.now(),
    });
  }
  return list;
}

export interface BackupBundle {
  version: 1;
  exportedAt: number;
  garden: GardenPlant[];
  history: HistoryItem[];
  settings: AppSettings;
  progress: UserProgress;
  wishlist?: WishlistPlant[];
}

export function parseAndValidateBackupJson(jsonText: string): BackupBundle {
  const parsed: unknown = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Format file cadangan tidak valid.");
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.garden) && !Array.isArray(obj.history)) {
    throw new Error("File cadangan tidak berisi data Dokter Tanaman.");
  }

  return {
    version: 1,
    exportedAt:
      typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
    garden: sanitizeGardenPlants(obj.garden),
    history: sanitizeHistoryList(obj.history),
    settings: sanitizeSettings(obj.settings),
    progress: sanitizeProgress(obj.progress),
    wishlist: sanitizeWishlistPlants(obj.wishlist),
  };
}
