import type { AppErrorState, ChatMessage, PlantDiagnosis } from "../types/plant";
import { normalizeDiagnosis } from "../utils/plantLogic";

export class PlantApiError extends Error {
  readonly kind: AppErrorState["kind"];

  constructor(kind: AppErrorState["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureOnline() {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new PlantApiError("offline", "Periksa koneksi internetmu.");
  }
}

export async function diagnosePlantPhoto(params: {
  imageBase64: string;
  mimeType: string;
  complaint?: string;
}): Promise<PlantDiagnosis> {
  ensureOnline();

  const performRequest = async (): Promise<Response> => {
    try {
      return await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
    } catch {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        throw new PlantApiError("offline", "Periksa koneksi internetmu.");
      }
      throw new PlantApiError("generic", "Ada gangguan, coba lagi ya.");
    }
  };

  let response = await performRequest();

  // Automatic 1x retry after 3 seconds on HTTP 429 rate limit
  if (response.status === 429) {
    await sleep(3000);
    ensureOnline();
    response = await performRequest();
  }

  if (response.status === 429) {
    throw new PlantApiError("rate_limit", "Dokter sedang ramai, coba lagi 1 menit lagi.");
  }

  if (!response.ok) {
    throw new PlantApiError("generic", "Ada gangguan, coba lagi ya.");
  }

  const data = (await response.json()) as { diagnosis?: unknown };
  if (!data?.diagnosis) {
    throw new PlantApiError("generic", "Ada gangguan, coba lagi ya.");
  }

  return normalizeDiagnosis(data.diagnosis);
}

export async function askPlantDoctor(params: {
  diagnosis: PlantDiagnosis;
  question: string;
  history: ChatMessage[];
}): Promise<string> {
  ensureOnline();

  let response: Response;
  try {
    response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      throw new PlantApiError("offline", "Periksa koneksi internetmu.");
    }
    throw new PlantApiError("generic", "Ada gangguan, coba lagi ya.");
  }

  if (response.status === 429) {
    throw new PlantApiError("rate_limit", "Dokter sedang ramai, coba lagi 1 menit lagi.");
  }

  if (!response.ok) {
    throw new PlantApiError("generic", "Ada gangguan, coba lagi ya.");
  }

  const data = (await response.json()) as { answer?: unknown };
  if (typeof data?.answer !== "string" || !data.answer.trim()) {
    throw new PlantApiError("generic", "Ada gangguan, coba lagi ya.");
  }

  return data.answer.trim();
}
