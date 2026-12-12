import test from "node:test";
import assert from "node:assert/strict";
import {
  buildShareText,
  buildSpeechSegments,
  buildSpeechText,
  formatRelativeTime,
  generateIcsContent,
  MAX_HISTORY_ITEMS,
  parseDiagnosisJson,
  sanitizeHistoryList,
  upsertHistoryItem,
} from "./plantLogic";
import type { HistoryItem, PlantDiagnosis } from "../types/plant";

const sampleDiagnosis: PlantDiagnosis = {
  isPlant: true,
  plantName: "Cabai Rawit",
  latinName: "Capsicum frutescens",
  status: "perhatian",
  problem: "Kutu daun",
  explanation: "Ada bintik kutu putih di balik daun muda yang membuat daun agak mengeriting.",
  todaySteps: [
    "Semprotkan campuran 1 liter air dan 3 tetes sabun cuci piring ke bawah daun.",
    "Lap daun yang penuh kutu dengan tisu basah secara perlahan.",
    "Pindahkan pot sementara ke tempat yang sirkulasi udaranya lancar.",
  ],
  materials: ["Air bersih", "Sabun cuci piring", "Botol semprot", "Tisu"],
  contagious: true,
  recheckDays: 3,
  prevention: [
    "Periksa balik daun setiap 2 hari sekali.",
    "Jangan terlalu rapat menaruh antar pot tanaman.",
  ],
  photoTip: "",
  confidence: 88,
  progress: "pertama",
  progressNote: "",
};

test("formatRelativeTime formats relative timestamps across locales", () => {
  const now = 1_700_000_000_000;
  assert.equal(formatRelativeTime(now - 20_000, now, "id"), "Baru saja");
  assert.equal(formatRelativeTime(now - 5 * 60_000, now, "id"), "5 menit lalu");
  assert.equal(formatRelativeTime(now - 3 * 3_600_000, now, "id"), "3 jam lalu");
  assert.equal(formatRelativeTime(now - 2 * 86_400_000, now, "id"), "2 hari lalu");
  assert.equal(formatRelativeTime(now - 5 * 60_000, now, "en"), "5m ago");
});

test("generateIcsContent creates event X days ahead at 07:00 with expected summary", () => {
  const baseDate = new Date(2026, 4, 10, 14, 30, 0); // May 10, 2026 14:30
  const ics = generateIcsContent("Cabai Rawit", 4, baseDate);

  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /BEGIN:VEVENT/);
  assert.match(ics, /DTSTART:20260514T070000/);
  assert.match(ics, /DTEND:20260514T071500/);
  assert.match(ics, /SUMMARY:Cek tanaman Cabai Rawit/);
  assert.match(ics, /END:VCALENDAR/);
});

test("buildSpeechText and buildSpeechSegments include structured sections", () => {
  const text = buildSpeechText(sampleDiagnosis);
  assert.match(text, /Cabai Rawit/);
  assert.match(text, /Perlu Perhatian/);
  assert.match(text, /Kutu daun/);
  assert.match(text, /Langkah 1:/);
  assert.match(text, /Langkah 3:/);

  const segments = buildSpeechSegments(sampleDiagnosis, "id");
  assert.deepEqual(
    segments.map((s) => s.sectionId),
    ["status", "explanation", "steps", "prevention"]
  );
  assert.match(segments[0]!.text, /Cabai Rawit/);
  assert.match(segments[2]!.text, /1:/);
});

test("buildShareText creates readable summary text", () => {
  const share = buildShareText(sampleDiagnosis);
  assert.match(share, /Cabai Rawit \(Capsicum frutescens\)/);
  assert.match(share, /Perlu Perhatian/);
  assert.match(share, /Cek lagi dalam 3 hari/);
});

test("parseDiagnosisJson normalizes limits, recheckDays, progress, and fallback todaySteps", () => {
  const json = JSON.stringify({
    ...sampleDiagnosis,
    todaySteps: ["1", "2", "3", "4 extra"],
    prevention: ["p1", "p2", "p3 extra"],
    confidence: 140,
    recheckDays: 30,
    progress: "membaik",
    progressNote: "Bercak putih berkurang drastis.",
  });

  const parsed = parseDiagnosisJson(json);
  assert.equal(parsed.todaySteps.length, 3);
  assert.equal(parsed.prevention.length, 2);
  assert.equal(parsed.confidence, 100);
  assert.equal(parsed.recheckDays, 14);
  assert.equal(parsed.progress, "membaik");
  assert.equal(parsed.progressNote, "Bercak putih berkurang drastis.");

  const invalidRecheck = parseDiagnosisJson(
    JSON.stringify({
      ...sampleDiagnosis,
      recheckDays: 0,
      todaySteps: [],
      progress: "unknown-value",
    })
  );
  assert.equal(invalidRecheck.recheckDays, 3);
  assert.equal(invalidRecheck.progress, "pertama");
  assert.deepEqual(invalidRecheck.todaySteps, [
    "Pantau tanaman 2-3 hari ke depan dan foto ulang jika gejala bertambah",
  ]);

  const healthyWithCustomProblem = parseDiagnosisJson(
    JSON.stringify({
      ...sampleDiagnosis,
      status: "sehat",
      problem: "Daun agak berdebu ringan",
      todaySteps: [],
    })
  );
  assert.equal(healthyWithCustomProblem.problem, "Daun agak berdebu ringan");
  assert.deepEqual(healthyWithCustomProblem.todaySteps, []);
});

test("upsertHistoryItem prepends and caps at 10 items", () => {
  let list: HistoryItem[] = [];
  for (let i = 0; i < 12; i++) {
    list = upsertHistoryItem(list, {
      id: `item-${i}`,
      createdAt: 1000 + i,
      thumbnail: "data:image/jpeg;base64,abc",
      diagnosis: sampleDiagnosis,
    });
  }
  assert.equal(list.length, MAX_HISTORY_ITEMS);
  assert.equal(list[0]?.id, "item-11");
  assert.equal(list[9]?.id, "item-2");
});

test("sanitizeHistoryList drops non-plant or malformed entries", () => {
  const sanitized = sanitizeHistoryList([
    { id: "bad-1" },
    {
      id: "non-plant",
      createdAt: 100,
      thumbnail: "data:image/jpeg;base64,abc",
      diagnosis: { ...sampleDiagnosis, isPlant: false },
    },
    {
      id: "valid-1",
      createdAt: 200,
      thumbnail: "data:image/jpeg;base64,abc",
      diagnosis: sampleDiagnosis,
    },
  ]);

  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0]?.id, "valid-1");
});
