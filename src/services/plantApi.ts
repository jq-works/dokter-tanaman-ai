import { getTranslations } from "../i18n/translations";
import type {
  AppErrorState,
  AppLanguage,
  CarePlan,
  ChatMessage,
  GardenLocation,
  LearnProblemDetail,
  PlantDiagnosis,
  PlantRecommendation,
  PreviousCheckContext,
} from "../types/plant";
import {
  normalizeCarePlan,
  normalizeLearnDetail,
  normalizeRecommendations,
} from "../utils/gardenLogic";
import { normalizeDiagnosis } from "../utils/plantLogic";

export class PlantApiError extends Error {
  readonly kind: AppErrorState["kind"];

  constructor(kind: AppErrorState["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

function getErrorMessages(lang: AppLanguage) {
  const dict = getTranslations(lang);
  return {
    QUOTA: dict.error.quota,
    TIMEOUT: dict.error.timeout,
    SERVER_ERROR: dict.error.server,
    offline: dict.error.offline,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureOnline(lang: AppLanguage = "id") {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new PlantApiError("offline", getErrorMessages(lang).offline);
  }
}

function mapServerPayloadToError(
  status: number,
  body: unknown,
  lang: AppLanguage = "id"
): PlantApiError {
  const msgs = getErrorMessages(lang);
  const code =
    body && typeof body === "object" && typeof (body as Record<string, unknown>).error === "string"
      ? (body as Record<string, unknown>).error
      : "";

  if (code === "QUOTA" || status === 429) {
    return new PlantApiError("QUOTA", msgs.QUOTA);
  }
  if (code === "TIMEOUT" || status === 504) {
    return new PlantApiError("TIMEOUT", msgs.TIMEOUT);
  }
  return new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
}

function hasStructuredServerCode(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const code = (body as Record<string, unknown>).error;
  return code === "QUOTA" || code === "TIMEOUT" || code === "SERVER_ERROR";
}

export async function diagnosePlantPhoto(params: {
  imageBase64: string;
  mimeType: string;
  complaint?: string;
  language?: AppLanguage;
  previousCheck?: PreviousCheckContext;
  onRetrying?: () => void;
}): Promise<PlantDiagnosis> {
  const lang = params.language ?? "id";
  const msgs = getErrorMessages(lang);
  ensureOnline(lang);

  const payload = JSON.stringify({
    imageBase64: params.imageBase64,
    mimeType: params.mimeType,
    complaint: params.complaint,
    language: lang,
    previousCheck: params.previousCheck
      ? {
          plantName: params.previousCheck.plantName,
          problem: params.previousCheck.problem,
          status: params.previousCheck.status,
          date: params.previousCheck.date,
        }
      : undefined,
  });

  const performRequest = async (): Promise<Response> => {
    try {
      return await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
    } catch {
      ensureOnline(lang);
      throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
    }
  };

  let response: Response;
  try {
    response = await performRequest();
  } catch (err) {
    if (err instanceof PlantApiError && err.kind === "offline") {
      throw err;
    }
    params.onRetrying?.();
    await sleep(1500);
    ensureOnline(lang);
    response = await performRequest();
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    if (!hasStructuredServerCode(errorBody) && (response.status === 502 || response.status === 503)) {
      params.onRetrying?.();
      await sleep(1500);
      ensureOnline(lang);
      const retryResponse = await performRequest();
      if (!retryResponse.ok) {
        const retryBody = await retryResponse.json().catch(() => null);
        throw mapServerPayloadToError(retryResponse.status, retryBody, lang);
      }
      const retryData = (await retryResponse.json().catch(() => null)) as { diagnosis?: unknown } | null;
      if (!retryData?.diagnosis) {
        throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
      }
      return normalizeDiagnosis(retryData.diagnosis);
    }

    throw mapServerPayloadToError(response.status, errorBody, lang);
  }

  const data = (await response.json().catch(() => null)) as { diagnosis?: unknown } | null;
  if (!data?.diagnosis) {
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }

  return normalizeDiagnosis(data.diagnosis);
}

export async function askPlantDoctor(params: {
  diagnosis?: PlantDiagnosis;
  question: string;
  history: ChatMessage[];
  language?: AppLanguage;
}): Promise<string> {
  const lang = params.language ?? "id";
  const msgs = getErrorMessages(lang);
  ensureOnline(lang);

  let response: Response;
  try {
    response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    ensureOnline(lang);
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw mapServerPayloadToError(response.status, errorBody, lang);
  }

  const data = (await response.json().catch(() => null)) as { answer?: unknown } | null;
  if (typeof data?.answer !== "string" || !data.answer.trim()) {
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }

  return data.answer.trim();
}

export async function fetchCarePlan(params: {
  plantName: string;
  latinName: string;
  location: GardenLocation;
  language?: AppLanguage;
}): Promise<CarePlan> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return normalizeCarePlan({});
  }

  try {
    const response = await fetch("/api/care-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      return normalizeCarePlan({});
    }

    const data = (await response.json().catch(() => null)) as { carePlan?: unknown } | null;
    if (!data?.carePlan) {
      return normalizeCarePlan({});
    }
    return normalizeCarePlan(data.carePlan);
  } catch {
    return normalizeCarePlan({});
  }
}

export async function fetchLearnProblemDetail(
  problemTitle: string,
  language: AppLanguage = "id"
): Promise<LearnProblemDetail> {
  const msgs = getErrorMessages(language);
  ensureOnline(language);

  let response: Response;
  try {
    response = await fetch("/api/learn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemTitle, language }),
    });
  } catch {
    ensureOnline(language);
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw mapServerPayloadToError(response.status, errorBody, language);
  }

  const data = (await response.json().catch(() => null)) as { detail?: unknown } | null;
  if (!data?.detail) {
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }

  return normalizeLearnDetail(data.detail);
}

export async function fetchPlantRecommendations(params: {
  place: string;
  careTime: string;
  purpose: string;
  language?: AppLanguage;
}): Promise<PlantRecommendation[]> {
  const lang = params.language ?? "id";
  const msgs = getErrorMessages(lang);
  ensureOnline(lang);

  let response: Response;
  try {
    response = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    ensureOnline(lang);
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw mapServerPayloadToError(response.status, errorBody, lang);
  }

  const data = (await response.json().catch(() => null)) as { items?: unknown } | null;
  const normalized = normalizeRecommendations(data);
  if (normalized.length === 0) {
    throw new PlantApiError("SERVER_ERROR", msgs.SERVER_ERROR);
  }
  return normalized;
}
