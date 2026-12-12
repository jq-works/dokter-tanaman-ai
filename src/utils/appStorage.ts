import type {
  AppLanguage,
  AppSettings,
  GardenPlant,
  LearnProblemDetail,
  UserProgress,
  WeatherData,
  WishlistPlant,
} from "../types/plant";
import {
  normalizeLearnDetail,
  sanitizeGardenPlants,
  sanitizeProgress,
  sanitizeSettings,
  sanitizeWishlistPlants,
} from "./gardenLogic";
import { clearHistoryStorage } from "./historyStorage";

export const GARDEN_STORAGE_KEY = "dokter-tanaman-garden";
export const SETTINGS_STORAGE_KEY = "dokter-tanaman-settings";
export const PROGRESS_STORAGE_KEY = "dokter-tanaman-progress";
export const WEATHER_STORAGE_KEY = "dokter-tanaman-weather";
export const LEARN_CACHE_STORAGE_KEY = "dokter-tanaman-learn-cache";
export const WISHLIST_STORAGE_KEY = "dokter-tanaman-wishlist";
export const PWA_DISMISSED_STORAGE_KEY = "dokter-tanaman-pwa-dismissed";

const WEATHER_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const DEFAULT_SETTINGS: AppSettings = {
  language: "id",
  theme: "system",
  speechSpeed: "normal",
  reminderTime: "07:00",
};

export const DEFAULT_PROGRESS: UserProgress = {
  totalScans: 0,
  wateringCount: 0,
  hasImprovedPlant: false,
  activityDates: [],
  completedRechecksByDay: {},
  unlockedAchievements: [],
};

export function loadGardenPlants(): GardenPlant[] {
  try {
    const raw = window.localStorage.getItem(GARDEN_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return sanitizeGardenPlants(parsed);
  } catch {
    return [];
  }
}

export function saveGardenPlants(plants: GardenPlant[]): GardenPlant[] {
  try {
    window.localStorage.setItem(GARDEN_STORAGE_KEY, JSON.stringify(plants));
    return plants;
  } catch {
    return plants;
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): AppSettings {
  const sanitized = sanitizeSettings(settings);
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage error
  }
  return sanitized;
}

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): UserProgress {
  const sanitized = sanitizeProgress(progress);
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage error
  }
  return sanitized;
}

export function loadCachedWeather(now: number = Date.now()): WeatherData | null {
  try {
    const raw = window.localStorage.getItem(WEATHER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WeatherData> | null;
    if (
      !parsed ||
      typeof parsed.temperature !== "number" ||
      typeof parsed.rainChance !== "number" ||
      typeof parsed.humidity !== "number" ||
      typeof parsed.fetchedAt !== "number"
    ) {
      return null;
    }
    if (now - parsed.fetchedAt > WEATHER_CACHE_TTL_MS) {
      return null;
    }
    return {
      locationName:
        typeof parsed.locationName === "string" && parsed.locationName.trim()
          ? parsed.locationName.trim()
          : "Lokasiku",
      latitude: typeof parsed.latitude === "number" ? parsed.latitude : 0,
      longitude: typeof parsed.longitude === "number" ? parsed.longitude : 0,
      temperature: parsed.temperature,
      rainChance: parsed.rainChance,
      humidity: parsed.humidity,
      uvIndex: typeof parsed.uvIndex === "number" ? parsed.uvIndex : 0,
      weatherCode: typeof parsed.weatherCode === "number" ? parsed.weatherCode : 0,
      fetchedAt: parsed.fetchedAt,
    };
  } catch {
    return null;
  }
}

export function loadLastWeatherLocation(): {
  locationName: string;
  latitude: number;
  longitude: number;
} | null {
  try {
    const raw = window.localStorage.getItem(WEATHER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WeatherData> | null;
    if (
      !parsed ||
      typeof parsed.latitude !== "number" ||
      typeof parsed.longitude !== "number"
    ) {
      return null;
    }
    return {
      locationName:
        typeof parsed.locationName === "string" && parsed.locationName.trim()
          ? parsed.locationName.trim()
          : "Lokasiku",
      latitude: parsed.latitude,
      longitude: parsed.longitude,
    };
  } catch {
    return null;
  }
}

export function saveWeatherCache(data: WeatherData): void {
  try {
    window.localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage error
  }
}

export function loadLearnProblemCache(
  problemId: string,
  lang: AppLanguage = "id"
): LearnProblemDetail | null {
  try {
    const raw = window.localStorage.getItem(LEARN_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, unknown> | null;
    if (!map || typeof map !== "object") return null;
    const cacheKey = `${lang}:${problemId}`;
    const entry = map[cacheKey] ?? (lang === "id" ? map[problemId] : undefined);
    if (!entry) return null;
    return normalizeLearnDetail(entry);
  } catch {
    return null;
  }
}

export function saveLearnProblemCache(
  problemId: string,
  detail: LearnProblemDetail,
  lang: AppLanguage = "id"
): void {
  try {
    const raw = window.localStorage.getItem(LEARN_CACHE_STORAGE_KEY);
    const map =
      raw && typeof JSON.parse(raw) === "object"
        ? (JSON.parse(raw) as Record<string, unknown>)
        : {};
    map[`${lang}:${problemId}`] = detail;
    window.localStorage.setItem(LEARN_CACHE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

export function loadWishlistPlants(): WishlistPlant[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeWishlistPlants(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveWishlistPlants(items: WishlistPlant[]): WishlistPlant[] {
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    return items;
  } catch {
    return items;
  }
}

export function loadPwaBannerDismissed(): boolean {
  try {
    return window.localStorage.getItem(PWA_DISMISSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function savePwaBannerDismissed(): void {
  try {
    window.localStorage.setItem(PWA_DISMISSED_STORAGE_KEY, "1");
  } catch {
    // Ignore storage error
  }
}

export function clearAllAppStorage(): void {
  try {
    window.localStorage.removeItem(GARDEN_STORAGE_KEY);
    window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    window.localStorage.removeItem(WEATHER_STORAGE_KEY);
    window.localStorage.removeItem(LEARN_CACHE_STORAGE_KEY);
    window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
    window.localStorage.removeItem(PWA_DISMISSED_STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
  clearHistoryStorage();
}
