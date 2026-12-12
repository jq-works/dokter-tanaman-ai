import type { HistoryItem, PlantDiagnosis, PlantStatus } from "../types/plant";

export const MAX_HISTORY_ITEMS = 10;

export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return "Baru saja";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} menit lalu`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays} hari lalu`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths} bulan lalu`;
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
  baseDate: Date = new Date()
): string {
  const safeDays = Number.isFinite(recheckDays) && recheckDays > 0 ? Math.round(recheckDays) : 3;
  const cleanName = plantName.trim() || "Tanaman";

  const targetStart = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + safeDays,
    7,
    0,
    0
  );
  const targetEnd = new Date(
    targetStart.getFullYear(),
    targetStart.getMonth(),
    targetStart.getDate(),
    7,
    15,
    0
  );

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

export function getStatusLabel(status: PlantStatus): string {
  switch (status) {
    case "sehat":
      return "Sehat 👍";
    case "perhatian":
      return "Perlu Perhatian";
    case "darurat":
      return "Butuh Tindakan Segera";
  }
}

export function buildSpeechText(diagnosis: PlantDiagnosis): string {
  if (!diagnosis.isPlant) {
    return "Sepertinya ini bukan tanaman. Coba foto daun atau batangnya dari dekat.";
  }

  const statusText =
    diagnosis.status === "sehat"
      ? "Sehat"
      : diagnosis.status === "perhatian"
      ? "Perlu Perhatian"
      : "Butuh Tindakan Segera";

  const parts: string[] = [
    `Tanaman ${diagnosis.plantName}.`,
    `Status: ${statusText}.`,
    diagnosis.problem ? `Masalah: ${diagnosis.problem}.` : "",
    diagnosis.explanation ? `Penjelasan: ${diagnosis.explanation}` : "",
  ];

  if (diagnosis.todaySteps.length > 0) {
    const stepsNarration = diagnosis.todaySteps
      .slice(0, 3)
      .map((step, index) => `Langkah ${index + 1}: ${step}`)
      .join(" ");
    parts.push(`Lakukan hari ini: ${stepsNarration}`);
  }

  return parts.filter(Boolean).join(" ");
}

export function buildShareText(diagnosis: PlantDiagnosis): string {
  const statusText = getStatusLabel(diagnosis.status);
  const steps = diagnosis.todaySteps
    .slice(0, 3)
    .map((step, i) => `${i + 1}. ${step}`)
    .join("\n");

  const lines = [
    `Hasil Dokter Tanaman 🌱`,
    `Tanaman: ${diagnosis.plantName}${diagnosis.latinName ? ` (${diagnosis.latinName})` : ""}`,
    `Status: ${statusText}`,
    `Masalah: ${diagnosis.problem}`,
    ``,
    diagnosis.explanation,
  ];

  if (steps) {
    lines.push("", "Lakukan Hari Ini:", steps);
  }

  if (diagnosis.recheckDays > 0) {
    lines.push("", `Cek lagi dalam ${diagnosis.recheckDays} hari.`);
  }

  return lines.join("\n");
}

export function normalizeDiagnosis(raw: unknown): PlantDiagnosis {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const validStatuses: PlantStatus[] = ["sehat", "perhatian", "darurat"];
  const rawStatus = typeof obj.status === "string" ? obj.status : "perhatian";
  const status: PlantStatus = validStatuses.includes(rawStatus as PlantStatus)
    ? (rawStatus as PlantStatus)
    : "perhatian";

  const toStringArray = (val: unknown, max: number): string[] => {
    if (!Array.isArray(val)) return [];
    return val
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim())
      .slice(0, max);
  };

  const rawConfidence = typeof obj.confidence === "number" ? obj.confidence : 75;
  const confidence = Math.max(0, Math.min(100, Math.round(rawConfidence)));

  const rawRecheck = typeof obj.recheckDays === "number" ? obj.recheckDays : 3;
  const recheckDays = Math.max(1, Math.min(90, Math.round(rawRecheck)));

  return {
    isPlant: Boolean(obj.isPlant),
    plantName: typeof obj.plantName === "string" ? obj.plantName.trim() : "",
    latinName: typeof obj.latinName === "string" ? obj.latinName.trim() : "",
    status,
    problem: typeof obj.problem === "string" ? obj.problem.trim() : "",
    explanation: typeof obj.explanation === "string" ? obj.explanation.trim() : "",
    todaySteps: toStringArray(obj.todaySteps, 3),
    materials: toStringArray(obj.materials, 10),
    contagious: Boolean(obj.contagious),
    recheckDays,
    prevention: toStringArray(obj.prevention, 2),
    photoTip: typeof obj.photoTip === "string" ? obj.photoTip.trim() : "",
    confidence,
  };
}

export function parseDiagnosisJson(rawText: string): PlantDiagnosis {
  const trimmed = rawText.trim();
  const parsed: unknown = JSON.parse(trimmed);
  return normalizeDiagnosis(parsed);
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
    });
  }

  return valid.slice(0, MAX_HISTORY_ITEMS);
}

export function upsertHistoryItem(list: HistoryItem[], newItem: HistoryItem): HistoryItem[] {
  const filtered = list.filter((item) => item.id !== newItem.id);
  return [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
}
