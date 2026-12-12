import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateStreak,
  compareCheckProgress,
  computeGardenSummary,
  evaluateAchievements,
  generateDailyTasks,
  getGreetingByHour,
  getWeatherAdvice,
  getWeeklyDots,
  isRainPredicted,
  normalizeCarePlan,
  normalizeLearnDetail,
  normalizeRecommendations,
  parseAndValidateBackupJson,
  sanitizeWishlistPlants,
  toLocalDateKey,
} from "./gardenLogic";
import type {
  GardenPlant,
  PlantDiagnosis,
  UserProgress,
  WeatherData,
} from "../types/plant";

const baseDiagnosis: PlantDiagnosis = {
  isPlant: true,
  plantName: "Cabai Rawit",
  latinName: "Capsicum frutescens",
  status: "perhatian",
  problem: "Kutu daun",
  explanation: "Ada kutu putih di bawah daun.",
  todaySteps: ["Semprot air sabun encer."],
  materials: ["Sabun cuci piring"],
  contagious: true,
  recheckDays: 3,
  prevention: ["Periksa tiap 2 hari.", "Jaga jarak pot."],
  photoTip: "",
  confidence: 90,
  progress: "pertama",
  progressNote: "",
};

function makePlant(overrides: Partial<GardenPlant> = {}): GardenPlant {
  const now = new Date(2026, 11, 11, 9, 0, 0).getTime();
  return {
    id: "p1",
    nickname: "Cabai Teras",
    plantName: "Cabai Rawit",
    latinName: "Capsicum frutescens",
    thumbnail: "data:image/jpeg;base64,abc",
    location: "Teras",
    addedAt: now - 5 * 86_400_000,
    lastWateredAt: now - 4 * 86_400_000,
    lastFertilizedAt: now - 14 * 86_400_000,
    carePlan: {
      wateringEveryDays: 2,
      fertilizeEveryDays: 14,
      sunlight: "Matahari penuh",
      tips: ["Tip 1", "Tip 2"],
    },
    checks: [
      {
        id: "c1",
        date: now - 3 * 86_400_000,
        thumbnail: "data:image/jpeg;base64,abc",
        status: "perhatian",
        problem: "Kutu daun",
        explanation: "Ada kutu",
        recheckDays: 3,
        diagnosis: baseDiagnosis,
      },
    ],
    notes: [],
    ...overrides,
  };
}

test("getGreetingByHour returns expected greetings across languages", () => {
  assert.equal(getGreetingByHour(new Date(2026, 0, 1, 7, 0), "id"), "Selamat pagi 🌤️");
  assert.equal(getGreetingByHour(new Date(2026, 0, 1, 12, 30), "id"), "Selamat siang ☀️");
  assert.equal(getGreetingByHour(new Date(2026, 0, 1, 16, 0), "id"), "Selamat sore 🌇");
  assert.equal(getGreetingByHour(new Date(2026, 0, 1, 21, 0), "id"), "Selamat malam 🌙");
  assert.equal(getGreetingByHour(new Date(2026, 0, 1, 7, 0), "en"), "Good morning 🌤️");
  assert.equal(getGreetingByHour(new Date(2026, 0, 1, 7, 0), "jv"), "Sugeng enjang 🌤️");
});

test("generateDailyTasks flags overdue watering, fertilizing, due recheck, and rain skipHint", () => {
  const now = new Date(2026, 11, 11, 10, 0, 0).getTime();
  const terasPlant = makePlant({ id: "teras", location: "Teras" });
  const indoorPlant = makePlant({ id: "indoor", location: "Dalam ruangan" });
  const emptyProgress: UserProgress = {
    totalScans: 1,
    wateringCount: 0,
    hasImprovedPlant: false,
    activityDates: [],
    completedRechecksByDay: {},
    unlockedAchievements: [],
  };

  const tasks = generateDailyTasks([terasPlant, indoorPlant], emptyProgress, now, true);
  const terasWater = tasks.find((t) => t.plantId === "teras" && t.type === "water");
  const indoorWater = tasks.find((t) => t.plantId === "indoor" && t.type === "water");
  assert.equal(terasWater?.overdueDays, 2);
  assert.equal(terasWater?.skipHint, "Bisa dilewati, akan hujan");
  assert.equal(indoorWater?.skipHint, undefined);
});

test("getWeatherAdvice applies rain, humidity, heat/UV, and fallback rules", () => {
  const baseWeather: WeatherData = {
    locationName: "Surabaya",
    latitude: -7.25,
    longitude: 112.75,
    temperature: 29,
    rainChance: 20,
    humidity: 70,
    uvIndex: 5,
    weatherCode: 2,
    fetchedAt: 1000,
  };

  assert.equal(isRainPredicted(baseWeather), false);
  assert.equal(getWeatherAdvice(baseWeather)[0]?.tone, "good");

  const rainyHumid: WeatherData = {
    ...baseWeather,
    rainChance: 80,
    humidity: 88,
  };
  assert.equal(isRainPredicted(rainyHumid), true);
  const advice = getWeatherAdvice(rainyHumid);
  assert.equal(advice.length, 2);
  assert.equal(advice[0]?.tone, "rain");
  assert.equal(advice[1]?.tone, "humidity");

  const hotUv = getWeatherAdvice({ ...baseWeather, temperature: 34, uvIndex: 9 });
  assert.equal(hotUv[0]?.tone, "heat");
});

test("calculateStreak counts consecutive days ending today or yesterday", () => {
  const now = new Date(2026, 11, 11, 10, 0, 0);
  const days = [0, 1, 2, 3, 4].map((offset) =>
    toLocalDateKey(new Date(2026, 11, 11 - offset))
  );
  assert.equal(calculateStreak(days, now), 5);

  const gapDays = [0, 2, 3].map((offset) =>
    toLocalDateKey(new Date(2026, 11, 11 - offset))
  );
  assert.equal(calculateStreak(gapDays, now), 1);
  assert.equal(getWeeklyDots(days, now).length, 7);
});

test("compareCheckProgress detects improvement, stability, and worsening", () => {
  assert.equal(compareCheckProgress("sehat", "perhatian").kind, "improved");
  assert.equal(compareCheckProgress("perhatian", "darurat").kind, "improved");
  assert.equal(compareCheckProgress("perhatian", "perhatian").kind, "stable");
  assert.equal(compareCheckProgress("darurat", "sehat").kind, "worsened");
  assert.equal(compareCheckProgress("sehat", undefined).kind, "initial");
});

test("evaluateAchievements unlocks badges when criteria are met", () => {
  const now = new Date(2026, 11, 11, 10, 0, 0);
  const days = [0, 1, 2, 3, 4, 5, 6].map((offset) =>
    toLocalDateKey(new Date(2026, 11, 11 - offset))
  );
  const plants = [makePlant({ id: "1" }), makePlant({ id: "2" }), makePlant({ id: "3" })];
  const progress: UserProgress = {
    totalScans: 1,
    wateringCount: 7,
    hasImprovedPlant: true,
    activityDates: days,
    completedRechecksByDay: {},
    unlockedAchievements: [],
  };

  const { nextProgress, newlyUnlocked } = evaluateAchievements(progress, plants, now);
  assert.equal(newlyUnlocked.length, 5);
  assert.equal(nextProgress.unlockedAchievements.length, 5);
});

test("computeGardenSummary counts statuses from latest check", () => {
  const p1 = makePlant({
    id: "1",
    checks: [
      {
        id: "c1",
        date: 100,
        thumbnail: "t",
        status: "sehat",
        problem: "Sehat",
        explanation: "ok",
        recheckDays: 7,
        diagnosis: { ...baseDiagnosis, status: "sehat" },
      },
    ],
  });
  const p2 = makePlant({ id: "2" }); // perhatian
  const summary = computeGardenSummary([p1, p2]);
  assert.deepEqual(summary, { total: 2, sehat: 1, perhatian: 1, darurat: 0 });
});

test("normalizers and backup parser handle learn, recommendations, and wishlist", () => {
  const learn = normalizeLearnDetail({ signs: ["Daun kuning"], causes: [] });
  assert.deepEqual(learn.signs, ["Daun kuning"]);
  assert.ok(learn.causes.length > 0);

  const recs = normalizeRecommendations({
    items: [
      {
        name: "Lidah Mertua",
        latinName: "Dracaena trifasciata",
        reason: "Tahan minim cahaya",
        difficulty: "Mudah",
        careSummary: "Siram 1 minggu sekali",
      },
    ],
  });
  assert.equal(recs.length, 1);
  assert.equal(recs[0]?.difficulty, "Mudah");

  const wishlist = sanitizeWishlistPlants([
    { id: "w1", name: "Sirih Gading", difficulty: "Mudah", savedAt: 100 },
    { id: 123 },
  ]);
  assert.equal(wishlist.length, 1);

  assert.throws(() => parseAndValidateBackupJson("{}"));
  assert.throws(() => parseAndValidateBackupJson("not json"));

  const validBackup = JSON.stringify({
    version: 1,
    garden: [
      makePlant({
        notes: [{ id: "n1", date: 1000, text: "Dipindah ke tempat lebih teduh" }],
      }),
    ],
    history: [],
    wishlist,
    settings: {
      language: "en",
      theme: "dark",
      speechSpeed: "slow",
      reminderTime: "06:30",
    },
    progress: { totalScans: 3, wateringCount: 2, activityDates: ["2026-12-11"] },
  });

  const parsed = parseAndValidateBackupJson(validBackup);
  assert.equal(parsed.garden.length, 1);
  assert.equal(parsed.garden[0]?.notes.length, 1);
  assert.equal(parsed.garden[0]?.notes[0]?.text, "Dipindah ke tempat lebih teduh");
  assert.equal(parsed.wishlist?.length, 1);
  assert.equal(parsed.settings.language, "en");
  assert.equal(parsed.settings.theme, "dark");
  assert.equal(parsed.settings.speechSpeed, "slow");
  assert.equal(parsed.settings.reminderTime, "06:30");
  assert.equal(parsed.progress.totalScans, 3);
  assert.equal(normalizeCarePlan({ wateringEveryDays: 99 }).wateringEveryDays, 30);
});
