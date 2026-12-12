import { getTranslations } from "../i18n/translations.ts";
import type {
  AppLanguage,
  HistoryItem,
  PlantDiagnosis,
  PlantStatus,
  PreviousCheckContext,
  ProgressStatus,
} from "../types/plant.ts";

export const MAX_HISTORY_ITEMS = 10;

export function formatRelativeTime(
  timestamp: number,
  now: number = Date.now(),
  lang: AppLanguage = "id"
): string {
  const dict = getTranslations(lang);
  const diffMs = Math.max(0, now - timestamp);
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return dict.time.justNow;
  }
  if (diffMinutes < 60) {
    return dict.time.minutesAgo(diffMinutes);
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return dict.time.hoursAgo(diffHours);
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return dict.time.daysAgo(diffDays);
  }

  const diffMonths = Math.floor(diffDays / 30);
  return dict.time.monthsAgo(diffMonths);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatIcsLocalDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());
  return `${year}${month}${day}T${hours}${minutes}${seconds}`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function generateIcsContent(
  plantName: string,
  recheckDays: number,
  baseDate: Date = new Date(),
  reminderTime: string = "07:00"
): string {
  const safeDays = Number.isFinite(recheckDays) && recheckDays > 0 ? Math.round(recheckDays) : 3;
  const cleanName = plantName.trim() || "Tanaman";

  const timeMatch = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(reminderTime.trim());
  const hour = timeMatch ? Number(timeMatch[1]) : 7;
  const minute = timeMatch ? Number(timeMatch[2]) : 0;

  const targetStart = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + safeDays,
    hour,
    minute,
    0
  );
  const targetEnd = new Date(targetStart.getTime() + 15 * 60_000);

  const dtStamp = formatIcsLocalDateTime(baseDate);
  const dtStart = formatIcsLocalDateTime(targetStart);
  const dtEnd = formatIcsLocalDateTime(targetEnd);
  const summary = escapeIcsText(`Cek tanaman ${cleanName}`);
  const description = escapeIcsText(
    `Waktunya memeriksa perkembangan ${cleanName} lewat Dokter Tanaman.`
  );
  const uid = `dokter-tanaman-${targetStart.getTime()}@doktertanaman.local`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dokter Tanaman//Pengingat Perawatan//ID",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function getStatusLabel(status: PlantStatus, lang: AppLanguage = "id"): string {
  return getTranslations(lang).result.statusLabels[status];
}

export interface SpeechSectionSegment {
  sectionId: "status" | "explanation" | "steps" | "prevention";
  text: string;
}

export function buildSpeechSegments(
  diagnosis: PlantDiagnosis,
  lang: AppLanguage = "id"
): SpeechSectionSegment[] {
  const dict = getTranslations(lang);
  if (!diagnosis.isPlant) {
    return [{ sectionId: "status", text: dict.result.notPlantMsg }];
  }

  const isHealthy = diagnosis.status === "sehat";
  const statusText = dict.result.statusLabels[diagnosis.status].replace(/👍/g, "").trim();

  const segments: SpeechSectionSegment[] = [];
  const introParts = [
    `${diagnosis.plantName || "Tanaman"}.`,
    `${statusText}.`,
    !isHealthy && diagnosis.problem ? `${diagnosis.problem}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  segments.push({ sectionId: "status", text: introParts });

  if (diagnosis.explanation) {
    segments.push({
      sectionId: "explanation",
      text: `${dict.result.whatIsWrongTitle} ${diagnosis.explanation}`,
    });
  }

  if (diagnosis.todaySteps.length > 0) {
    const stepsNarration = diagnosis.todaySteps
      .slice(0, 3)
      .map((step, index) => `${index + 1}: ${step}`)
      .join(" ");
    const heading = isHealthy
      ? dict.result.stepsTitleHealthy.replace(/🌿/g, "").trim()
      : dict.result.stepsTitleProblem.replace(/✅/g, "").trim();
    segments.push({
      sectionId: "steps",
      text: `${heading}: ${stepsNarration}`,
    });
  }

  if (diagnosis.prevention.length > 0) {
    segments.push({
      sectionId: "prevention",
      text: `${dict.result.preventionTitle}: ${diagnosis.prevention.slice(0, 2).join(" ")}`,
    });
  }

  return segments;
}

export function buildSpeechText(
  diagnosis: PlantDiagnosis,
  lang: AppLanguage = "id"
): string {
  if (!diagnosis.isPlant) {
    return getTranslations(lang).result.notPlantMsg;
  }

  const isHealthy = diagnosis.status === "sehat";
  const statusText = isHealthy
    ? "Sehat"
    : diagnosis.status === "perhatian"
    ? "Perlu Perhatian"
    : "Butuh Tindakan Segera";

  if (lang === "id") {
    const parts: string[] = [
      `Tanaman ${diagnosis.plantName}.`,
      `Status: ${statusText}.`,
      !isHealthy && diagnosis.problem ? `Masalah: ${diagnosis.problem}.` : "",
      diagnosis.explanation ? `Penjelasan: ${diagnosis.explanation}` : "",
    ];

    if (diagnosis.todaySteps.length > 0) {
      const stepsNarration = diagnosis.todaySteps
        .slice(0, 3)
        .map((step, index) => `Langkah ${index + 1}: ${step}`)
        .join(" ");
      parts.push(`${isHealthy ? "Perawatan rutin" : "Lakukan hari ini"}: ${stepsNarration}`);
    }
    return parts.filter(Boolean).join(" ");
  }

  return buildSpeechSegments(diagnosis, lang)
    .map((s) => s.text)
    .join(" ");
}

export function buildShareText(
  diagnosis: PlantDiagnosis,
  lang: AppLanguage = "id"
): string {
  const dict = getTranslations(lang);
  const statusText = getStatusLabel(diagnosis.status, lang);
  const steps = diagnosis.todaySteps
    .slice(0, 3)
    .map((step, i) => `${i + 1}. ${step}`)
    .join("\n");

  const lines = [
    `${dict.brandName} 🌱`,
    `${diagnosis.plantName}${diagnosis.latinName ? ` (${diagnosis.latinName})` : ""}`,
    `Status: ${statusText}`,
    diagnosis.status !== "sehat" && diagnosis.problem ? `${diagnosis.problem}` : "",
    "",
    diagnosis.explanation,
  ].filter((l, idx) => idx !== 3 || Boolean(l));

  if (steps) {
    const stepsTitle =
      diagnosis.status === "sehat"
        ? dict.result.stepsTitleHealthy
        : dict.result.stepsTitleProblem;
    lines.push("", stepsTitle, steps);
  }

  if (diagnosis.recheckDays > 0) {
    lines.push("", dict.result.recheckTitle(diagnosis.recheckDays));
  }

  return lines.join("\n");
}

export const FALLBACK_NON_HEALTHY_STEP =
  "Pantau tanaman 2-3 hari ke depan dan foto ulang jika gejala bertambah";

export function normalizeDiagnosis(raw: unknown): PlantDiagnosis {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const validStatuses: PlantStatus[] = ["sehat", "perhatian", "darurat"];
  const rawStatus = typeof obj.status === "string" ? obj.status : "perhatian";
  const status: PlantStatus = validStatuses.includes(rawStatus as PlantStatus)
    ? (rawStatus as PlantStatus)
    : "perhatian";

  const validProgress: ProgressStatus[] = ["membaik", "sama", "memburuk", "pertama"];
  const rawProgress = typeof obj.progress === "string" ? obj.progress : "pertama";
  const progress: ProgressStatus = validProgress.includes(rawProgress as ProgressStatus)
    ? (rawProgress as ProgressStatus)
    : "pertama";

  const toStringArray = (val: unknown, max: number): string[] => {
    if (!Array.isArray(val)) return [];
    return val
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim())
      .slice(0, max);
  };

  const isPlant = Boolean(obj.isPlant);

  const rawConfidence =
    typeof obj.confidence === "number" && Number.isFinite(obj.confidence)
      ? obj.confidence
      : 75;
  const confidence = Math.max(0, Math.min(100, Math.round(rawConfidence)));

  const rawRecheck =
    typeof obj.recheckDays === "number" && Number.isFinite(obj.recheckDays)
      ? Math.round(obj.recheckDays)
      : NaN;
  const recheckDays =
    Number.isFinite(rawRecheck) && rawRecheck >= 1
      ? Math.min(14, rawRecheck)
      : 3;

  let todaySteps = toStringArray(obj.todaySteps, 3);
  if (isPlant && status !== "sehat" && todaySteps.length === 0) {
    todaySteps = [FALLBACK_NON_HEALTHY_STEP];
  }

  return {
    isPlant,
    plantName: typeof obj.plantName === "string" ? obj.plantName.trim() : "",
    latinName: typeof obj.latinName === "string" ? obj.latinName.trim() : "",
    status,
    problem: typeof obj.problem === "string" ? obj.problem.trim() : "",
    explanation: typeof obj.explanation === "string" ? obj.explanation.trim() : "",
    todaySteps,
    materials: toStringArray(obj.materials, 10),
    contagious: Boolean(obj.contagious),
    recheckDays,
    prevention: toStringArray(obj.prevention, 2),
    photoTip: typeof obj.photoTip === "string" ? obj.photoTip.trim() : "",
    confidence,
    progress,
    progressNote: typeof obj.progressNote === "string" ? obj.progressNote.trim() : "",
  };
}

export function parseDiagnosisJson(rawText: string): PlantDiagnosis {
  const trimmed = rawText.trim();
  const parsed: unknown = JSON.parse(trimmed);
  return normalizeDiagnosis(parsed);
}

function sanitizePreviousCheck(raw: unknown): PreviousCheckContext | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.plantName !== "string" || typeof obj.date !== "number") return undefined;
  const validStatuses: PlantStatus[] = ["sehat", "perhatian", "darurat"];
  const status: PlantStatus = validStatuses.includes(obj.status as PlantStatus)
    ? (obj.status as PlantStatus)
    : "perhatian";
  return {
    plantName: obj.plantName.trim(),
    problem: typeof obj.problem === "string" ? obj.problem.trim() : "",
    status,
    date: obj.date,
    thumbnail: typeof obj.thumbnail === "string" ? obj.thumbnail : undefined,
  };
}

export function sanitizeHistoryList(raw: unknown): HistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const valid: HistoryItem[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id !== "string" ||
      typeof obj.createdAt !== "number" ||
      typeof obj.thumbnail !== "string" ||
      !obj.diagnosis ||
      typeof obj.diagnosis !== "object"
    ) {
      continue;
    }

    const diagnosis = normalizeDiagnosis(obj.diagnosis);
    if (!diagnosis.isPlant) continue;

    valid.push({
      id: obj.id,
      createdAt: obj.createdAt,
      thumbnail: obj.thumbnail,
      complaint: typeof obj.complaint === "string" ? obj.complaint : undefined,
      diagnosis,
      checkedSteps: Array.isArray(obj.checkedSteps)
        ? obj.checkedSteps.map((v) => Boolean(v))
        : undefined,
      gardenPlantId: typeof obj.gardenPlantId === "string" ? obj.gardenPlantId : undefined,
      previousCheck: sanitizePreviousCheck(obj.previousCheck),
    });
  }

  return valid.slice(0, MAX_HISTORY_ITEMS);
}

export function upsertHistoryItem(list: HistoryItem[], newItem: HistoryItem): HistoryItem[] {
  const filtered = list.filter((item) => item.id !== newItem.id);
  return [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
}
