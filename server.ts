import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

import { normalizeDiagnosis } from "./src/utils/plantLogic.ts";
import {
  normalizeCarePlan,
  normalizeLearnDetail,
  normalizeRecommendations,
} from "./src/utils/gardenLogic.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_CHARS = 5_500_000; // ~4MB decoded limit after client resize

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const ATTEMPT_TIMEOUT_MS = 25_000;
const RETRY_DELAYS_MS = [1_500, 3_000];

type SupportedLanguage = "id" | "en" | "jv";

function resolveLanguage(raw: unknown): SupportedLanguage {
  return raw === "en" || raw === "jv" || raw === "id" ? raw : "id";
}

function getLanguageInstruction(lang: SupportedLanguage): string {
  switch (lang) {
    case "en":
      return "Tulis semua jawaban dalam bahasa English (simple everyday English, easy for beginners and older adults to understand).";
    case "jv":
      return "Tulis semua jawaban dalam bahasa Jawa (Bahasa Jawa krama/ngoko lugu yang sopan, hangat, dan mudah dipahami orang tua sehari-hari).";
    default:
      return "Tulis semua jawaban dalam bahasa Indonesia yang ramah dan sehari-hari.";
  }
}

const DIAGNOSIS_SYSTEM_INSTRUCTION = `Kamu adalah Dokter Tanaman, ahli tanaman yang ramah untuk orang awam di Indonesia. Kenali tanaman apa pun dari foto (tanaman hias, sayur, buah, cabai, tomat, padi, pohon, sukulen, anggrek, dll.) dan nilai kesehatannya. Gunakan bahasa sehari-hari yang singkat dan jelas, tanpa istilah ilmiah kecuali nama Latin.
Aturan:
1. Jujur: jika ada gejala, jangan bilang sehat.
2. Hanya sebutkan gejala yang benar-benar terlihat di foto.
3. 'todaySteps' maksimal 3 langkah konkret yang bisa dilakukan hari ini. Utamakan bahan rumah tangga yang aman (sabun cuci piring encer, bawang putih, air, gunting bersih, dll.).
4. Jika memang perlu obat dari toko pertanian, sebutkan jenis bahan aktifnya (bukan merek) dan ingatkan memakai sarung tangan serta mengikuti aturan di label.
5. Jika foto buram, gelap, atau terlalu jauh, isi photoTip dengan saran singkat cara memotret ulang.
6. Jika gambar bukan tanaman, isPlant = false dan field lain boleh diisi kosong.
7. Sesuaikan saran dengan iklim tropis Indonesia.
8. Untuk field 'progress' dan 'progressNote': jika ada data pemeriksaan sebelumnya, bandingkan kondisi foto sekarang dengan pemeriksaan sebelumnya dan pilih 'membaik', 'sama', atau 'memburuk' serta tulis 1 kalimat singkat 'progressNote'. Jika tidak ada data sebelumnya, isi 'progress' = 'pertama' dan 'progressNote' = "".`;

const DIAGNOSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isPlant: {
      type: Type.BOOLEAN,
      description: "Benar jika gambar menampilkan tanaman, daun, batang, bunga, atau pohon.",
    },
    plantName: {
      type: Type.STRING,
      description: "Nama umum tanaman.",
    },
    latinName: {
      type: Type.STRING,
      description: "Nama ilmiah Latin tanaman.",
    },
    status: {
      type: Type.STRING,
      enum: ["sehat", "perhatian", "darurat"],
      description: "Status kesehatan tanaman saat ini.",
    },
    problem: {
      type: Type.STRING,
      description: "Nama masalah singkat, misalnya 'Kutu daun', 'Kebanyakan air', atau 'Sehat'.",
    },
    explanation: {
      type: Type.STRING,
      description: "Penjelasan singkat 1-2 kalimat dalam bahasa sehari-hari.",
    },
    todaySteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Maksimal 3 langkah konkret yang bisa dilakukan hari ini.",
    },
    materials: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Daftar bahan yang dibutuhkan (utamakan bahan rumah tangga).",
    },
    contagious: {
      type: Type.BOOLEAN,
      description: "True jika masalah dapat menular ke tanaman lain di dekatnya.",
    },
    recheckDays: {
      type: Type.INTEGER,
      description: "Jumlah hari sampai pemeriksaan ulang (misalnya 3 atau 7).",
    },
    prevention: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 tips pencegahan singkat agar masalah tidak terulang.",
    },
    photoTip: {
      type: Type.STRING,
      description: "Saran singkat cara foto ulang jika foto kurang jelas, kosong jika foto sudah jelas.",
    },
    confidence: {
      type: Type.INTEGER,
      description: "Tingkat keyakinan diagnosis dari 0 sampai 100.",
    },
    progress: {
      type: Type.STRING,
      enum: ["membaik", "sama", "memburuk", "pertama"],
      description: "Perkembangan dibanding pemeriksaan sebelumnya, atau 'pertama' jika baru pertama kali.",
    },
    progressNote: {
      type: Type.STRING,
      description: "Catatan singkat 1 kalimat membandingkan kondisi sekarang dengan sebelumnya (kosong jika 'pertama').",
    },
  },
  required: [
    "isPlant",
    "plantName",
    "latinName",
    "status",
    "problem",
    "explanation",
    "todaySteps",
    "materials",
    "contagious",
    "recheckDays",
    "prevention",
    "photoTip",
    "confidence",
    "progress",
    "progressNote",
  ],
};

const CARE_PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    wateringEveryDays: {
      type: Type.INTEGER,
      description: "Berapa hari sekali tanaman disiram di iklim tropis Indonesia (1-30).",
    },
    fertilizeEveryDays: {
      type: Type.INTEGER,
      description: "Berapa hari sekali tanaman diberi pupuk dasar (3-60).",
    },
    sunlight: {
      type: Type.STRING,
      description: "Kebutuhan cahaya singkat dalam bahasa sehari-hari.",
    },
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 tips singkat perawatan harian tanaman ini.",
    },
  },
  required: ["wateringEveryDays", "fertilizeEveryDays", "sunlight", "tips"],
};

const LEARN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    signs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-4 ciri-ciri umum yang mudah dikenali di daun, batang, atau akar.",
    },
    causes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 penyebab paling sering di iklim tropis Indonesia.",
    },
    solutions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-4 cara mengatasi praktis, utamakan bahan rumah tangga yang aman.",
    },
    prevention: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 langkah pencegahan agar tidak terulang.",
    },
  },
  required: ["signs", "causes", "solutions", "prevention"],
};

const RECOMMEND_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "Nama tanaman.",
          },
          latinName: {
            type: Type.STRING,
            description: "Nama Latin tanaman.",
          },
          reason: {
            type: Type.STRING,
            description: "Alasan singkat kenapa tanaman ini cocok (1-2 kalimat).",
          },
          difficulty: {
            type: Type.STRING,
            enum: ["Mudah", "Sedang", "Sulit"],
            description: "Tingkat kesulitan merawat tanaman (wajib salah satu: Mudah, Sedang, Sulit).",
          },
          careSummary: {
            type: Type.STRING,
            description: "Ringkasan cara merawat singkat (siram dan cahaya).",
          },
        },
        required: ["name", "latinName", "reason", "difficulty", "careSummary"],
      },
      description: "Tepat 4 rekomendasi tanaman yang cocok.",
    },
  },
  required: ["items"],
};

const ASK_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer: {
      type: Type.STRING,
      description: "Jawaban singkat, ramah, dan langsung ke inti dalam bahasa sehari-hari.",
    },
  },
  required: ["answer"],
};

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

type ServerErrorCode = "QUOTA" | "TIMEOUT" | "SERVER_ERROR";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyErrorCode(err: unknown): ServerErrorCode {
  if (!err || typeof err !== "object") return "SERVER_ERROR";
  const e = err as Record<string, unknown>;
  const status = e.status ?? e.code;
  const name = typeof e.name === "string" ? e.name : "";
  const message = typeof e.message === "string" ? e.message : "";
  const lower = message.toLowerCase();

  if (
    status === 429 ||
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    lower.includes("quota")
  ) {
    return "QUOTA";
  }

  if (
    name === "AbortError" ||
    message === "ATTEMPT_TIMEOUT" ||
    lower.includes("timeout") ||
    lower.includes("timed out")
  ) {
    return "TIMEOUT";
  }

  return "SERVER_ERROR";
}

function getSafeErrorTypeLabel(err: unknown): string {
  if (!err || typeof err !== "object") return "UNKNOWN_ERROR";
  const e = err as Record<string, unknown>;
  const code = classifyErrorCode(err);
  if (e.message === "EMPTY_RESPONSE") return "EMPTY_RESPONSE";
  if (e.message === "SCHEMA_MISMATCH") return "SCHEMA_MISMATCH";
  if (e.message === "MISSING_API_KEY") return "MISSING_API_KEY";
  if (err instanceof SyntaxError) return "INVALID_JSON";
  const status = e.status ?? e.code;
  if (typeof status === "number") return `${code}_HTTP_${status}`;
  return code;
}

async function runWithTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      fn(controller.signal),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error("ATTEMPT_TIMEOUT"));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function executeWithRetryAndFallback<T>(
  endpointName: string,
  runAttempt: (model: string, signal: AbortSignal) => Promise<T>
): Promise<T> {
  const plan: Array<{ model: string; delayBeforeMs: number }> = [
    { model: PRIMARY_MODEL, delayBeforeMs: 0 },
    { model: PRIMARY_MODEL, delayBeforeMs: RETRY_DELAYS_MS[0] },
    { model: PRIMARY_MODEL, delayBeforeMs: RETRY_DELAYS_MS[1] },
    { model: FALLBACK_MODEL, delayBeforeMs: 0 },
  ];

  let lastError: unknown;

  for (let i = 0; i < plan.length; i++) {
    const step = plan[i];
    if (step.delayBeforeMs > 0) {
      await sleep(step.delayBeforeMs);
    }

    try {
      return await runWithTimeout(
        (signal) => runAttempt(step.model, signal),
        ATTEMPT_TIMEOUT_MS
      );
    } catch (err) {
      lastError = err;
      const errorType = getSafeErrorTypeLabel(err);
      console.error(
        `[${endpointName}] Attempt ${i + 1}/${plan.length} failed (model=${step.model}, type=${errorType})`
      );
      if (err instanceof Error && err.message === "MISSING_API_KEY") {
        throw err;
      }
    }
  }

  throw lastError;
}

function isValidDiagnosisPayload(raw: unknown): raw is Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.isPlant !== "boolean") return false;
  if (
    typeof obj.status !== "string" ||
    !["sehat", "perhatian", "darurat"].includes(obj.status)
  ) {
    return false;
  }
  if (obj.isPlant) {
    if (typeof obj.plantName !== "string") return false;
    if (!Array.isArray(obj.todaySteps)) return false;
    if (!Array.isArray(obj.prevention)) return false;
  }
  return true;
}

function sendMappedServerError(res: express.Response, err: unknown) {
  const code = classifyErrorCode(err);
  if (code === "QUOTA") {
    return res.status(429).json({
      error: "QUOTA",
      message: "Dokter sedang ramai. Coba lagi dalam 1 menit.",
    });
  }
  if (code === "TIMEOUT") {
    return res.status(504).json({
      error: "TIMEOUT",
      message: "Koneksi lambat. Coba lagi ya.",
    });
  }
  return res.status(500).json({
    error: "SERVER_ERROR",
    message: "Ada gangguan sebentar. Coba lagi ya.",
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "6mb" }));

  app.post("/api/diagnose", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64.trim() : "";
      const mimeType = typeof body?.mimeType === "string" ? body.mimeType.trim() : "";
      const complaint =
        typeof body?.complaint === "string" ? body.complaint.trim().slice(0, 300) : "";
      const language = resolveLanguage(body?.language);
      const previousCheck =
        body?.previousCheck && typeof body.previousCheck === "object"
          ? (body.previousCheck as Record<string, unknown>)
          : undefined;

      if (!imageBase64 || imageBase64.length > MAX_BASE64_CHARS) {
        return res.status(400).json({
          error: "INVALID_IMAGE",
          message: "Ukuran foto tidak valid atau terlalu besar.",
        });
      }

      if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
        return res.status(400).json({
          error: "INVALID_MIME",
          message: "Format foto harus JPEG, PNG, atau WebP.",
        });
      }

      const ai = getAiClient();
      const previousCheckPrompt = previousCheck
        ? `\n\nData pemeriksaan sebelumnya pada tanaman ini:\n- Nama tanaman: ${String(
            previousCheck.plantName ?? ""
          )}\n- Masalah sebelumnya: ${String(
            previousCheck.problem ?? "-"
          )}\n- Status sebelumnya: ${String(
            previousCheck.status ?? ""
          )}\n- Tanggal pemeriksaan sebelumnya: ${
            typeof previousCheck.date === "number"
              ? new Date(previousCheck.date).toISOString().slice(0, 10)
              : "-"
          }\nBandingkan foto sekarang dengan data sebelumnya, lalu isi field 'progress' ('membaik', 'sama', atau 'memburuk') dan 'progressNote' (1 kalimat).`
        : `\n\nIni adalah pemeriksaan pertama (tidak ada data sebelumnya). Isi 'progress' = "pertama" dan 'progressNote' = "".`;

      const promptText = `${
        complaint
          ? `Periksa tanaman pada foto ini. Keluhan/catatan pemilik tanaman: "${complaint}".`
          : "Periksa tanaman pada foto ini."
      }${previousCheckPrompt}\nBerikan diagnosis lengkap sesuai schema JSON.`;

      const diagnosis = await executeWithRetryAndFallback(
        "/api/diagnose",
        async (model, signal) => {
          const response = await ai.models.generateContent({
            model,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: imageBase64,
                  },
                },
                {
                  text: promptText,
                },
              ],
            },
            config: {
              abortSignal: signal,
              systemInstruction: `${DIAGNOSIS_SYSTEM_INSTRUCTION}\n${getLanguageInstruction(language)}`,
              responseMimeType: "application/json",
              responseSchema: DIAGNOSIS_RESPONSE_SCHEMA,
              ...(model === PRIMARY_MODEL
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const rawText = (response.text ?? "").trim();
          if (!rawText) {
            throw new Error("EMPTY_RESPONSE");
          }

          const parsed: unknown = JSON.parse(rawText);
          if (!isValidDiagnosisPayload(parsed)) {
            throw new Error("SCHEMA_MISMATCH");
          }

          const normalized = normalizeDiagnosis(parsed);
          if (!previousCheck) {
            normalized.progress = "pertama";
            normalized.progressNote = "";
          }
          return normalized;
        }
      );

      return res.json({ diagnosis });
    } catch (err) {
      return sendMappedServerError(res, err);
    }
  });

  app.post("/api/ask", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const question = typeof body?.question === "string" ? body.question.trim().slice(0, 300) : "";
      const language = resolveLanguage(body?.language);
      const diagnosis =
        body?.diagnosis && typeof body.diagnosis === "object"
          ? (body.diagnosis as Record<string, unknown>)
          : undefined;
      const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

      if (!question) {
        return res.status(400).json({
          error: "INVALID_INPUT",
          message: "Pertanyaan tidak boleh kosong.",
        });
      }

      const ai = getAiClient();
      const chatTranscript = history
        .filter(
          (m): m is { role: string; text: string } =>
            Boolean(m) &&
            typeof m === "object" &&
            typeof (m as Record<string, unknown>).role === "string" &&
            typeof (m as Record<string, unknown>).text === "string"
        )
        .map((m) => `${m.role === "user" ? "Pemilik" : "Dokter"}: ${m.text}`)
        .join("\n");

      let prompt: string;
      let systemInstruction: string;

      if (diagnosis) {
        const contextSummary = [
          `Nama tanaman: ${String(diagnosis.plantName ?? "")} (${String(diagnosis.latinName ?? "")})`,
          `Status: ${String(diagnosis.status ?? "")}`,
          `Masalah: ${String(diagnosis.problem ?? "")}`,
          `Penjelasan: ${String(diagnosis.explanation ?? "")}`,
          `Langkah hari ini: ${Array.isArray(diagnosis.todaySteps) ? diagnosis.todaySteps.join("; ") : ""}`,
          `Bahan: ${Array.isArray(diagnosis.materials) ? diagnosis.materials.join(", ") : ""}`,
        ].join("\n");

        prompt = [
          "Konteks diagnosis tanaman sebelumnya:",
          contextSummary,
          chatTranscript ? `\nPercakapan sebelumnya:\n${chatTranscript}` : "",
          `\nPertanyaan pemilik tanaman sekarang: "${question}"`,
        ]
          .filter(Boolean)
          .join("\n");

        systemInstruction = `Kamu adalah Dokter Tanaman yang ramah untuk orang awam di Indonesia. Jawab pertanyaan lanjutan dengan bahasa sehari-hari yang mudah dipahami orang tua. Jawaban MAKSIMAL 3 kalimat singkat dan langsung ke inti, sesuai iklim tropis Indonesia, tanpa istilah ilmiah rumit. ${getLanguageInstruction(
          language
        )}`;
      } else {
        prompt = [
          chatTranscript ? `Percakapan sebelumnya:\n${chatTranscript}\n` : "",
          `Pertanyaan pengguna tentang tanaman: "${question}"`,
        ]
          .filter(Boolean)
          .join("\n");

        systemInstruction = `Kamu adalah Dokter Tanaman yang ramah untuk orang awam dan orang tua di Indonesia. Jawab pertanyaan umum seputar tanaman dengan bahasa sehari-hari yang hangat dan jelas, sesuai iklim tropis Indonesia, tanpa istilah ilmiah rumit. Jawaban MAKSIMAL 4 kalimat singkat. ${getLanguageInstruction(
          language
        )}`;
      }

      const answer = await executeWithRetryAndFallback(
        "/api/ask",
        async (model, signal) => {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              abortSignal: signal,
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema: ASK_RESPONSE_SCHEMA,
              ...(model === PRIMARY_MODEL
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const rawText = (response.text ?? "").trim();
          if (!rawText) {
            throw new Error("EMPTY_RESPONSE");
          }

          const parsed = JSON.parse(rawText) as { answer?: unknown };
          if (!parsed || typeof parsed.answer !== "string" || !parsed.answer.trim()) {
            throw new Error("SCHEMA_MISMATCH");
          }
          return parsed.answer.trim();
        }
      );

      return res.json({ answer });
    } catch (err) {
      return sendMappedServerError(res, err);
    }
  });

  app.post("/api/care-plan", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const plantName =
        typeof body?.plantName === "string" ? body.plantName.trim().slice(0, 120) : "";
      const latinName =
        typeof body?.latinName === "string" ? body.latinName.trim().slice(0, 120) : "";
      const location =
        typeof body?.location === "string" ? body.location.trim().slice(0, 60) : "Teras";
      const language = resolveLanguage(body?.language);

      if (!plantName) {
        return res.status(400).json({
          error: "INVALID_INPUT",
          message: "Nama tanaman harus diisi.",
        });
      }

      const ai = getAiClient();
      const prompt = `Buat jadwal perawatan harian sederhana untuk tanaman "${plantName}"${
        latinName ? ` (${latinName})` : ""
      } yang diletakkan di lokasi "${location}" pada iklim tropis Indonesia.`;

      const carePlan = await executeWithRetryAndFallback(
        "/api/care-plan",
        async (model, signal) => {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              abortSignal: signal,
              systemInstruction: `Kamu adalah Dokter Tanaman di Indonesia. Berikan jadwal siram, pupuk, kebutuhan sinar matahari singkat, dan 2 tips praktis yang sesuai iklim tropis Indonesia dalam bahasa sehari-hari. ${getLanguageInstruction(
                language
              )}`,
              responseMimeType: "application/json",
              responseSchema: CARE_PLAN_RESPONSE_SCHEMA,
              ...(model === PRIMARY_MODEL
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const rawText = (response.text ?? "").trim();
          if (!rawText) {
            throw new Error("EMPTY_RESPONSE");
          }

          const parsed: unknown = JSON.parse(rawText);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("SCHEMA_MISMATCH");
          }
          return normalizeCarePlan(parsed);
        }
      );

      return res.json({ carePlan });
    } catch (err) {
      return sendMappedServerError(res, err);
    }
  });

  app.post("/api/learn", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const problemTitle =
        typeof body?.problemTitle === "string"
          ? body.problemTitle.trim().slice(0, 120)
          : "";
      const language = resolveLanguage(body?.language);

      if (!problemTitle) {
        return res.status(400).json({
          error: "INVALID_INPUT",
          message: "Topik masalah tanaman harus diisi.",
        });
      }

      const ai = getAiClient();
      const prompt = `Jelaskan masalah tanaman "${problemTitle}" untuk pemilik tanaman rumahan di Indonesia. Berikan ciri-ciri, penyebab, cara mengatasi (utamakan bahan alami atau bahan rumah tangga yang mudah dicari), dan pencegahan sesuai schema JSON.`;

      const detail = await executeWithRetryAndFallback(
        "/api/learn",
        async (model, signal) => {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              abortSignal: signal,
              systemInstruction: `Kamu adalah Dokter Tanaman di Indonesia. Gunakan bahasa sehari-hari yang ramah, praktis, dan mudah dipahami orang tua tanpa istilah ilmiah rumit. Utamakan solusi memakai bahan yang ada di rumah. ${getLanguageInstruction(
                language
              )}`,
              responseMimeType: "application/json",
              responseSchema: LEARN_RESPONSE_SCHEMA,
              ...(model === PRIMARY_MODEL
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const rawText = (response.text ?? "").trim();
          if (!rawText) {
            throw new Error("EMPTY_RESPONSE");
          }

          const parsed: unknown = JSON.parse(rawText);
          if (
            !parsed ||
            typeof parsed !== "object" ||
            Array.isArray(parsed) ||
            !Array.isArray((parsed as Record<string, unknown>).signs) ||
            !Array.isArray((parsed as Record<string, unknown>).solutions)
          ) {
            throw new Error("SCHEMA_MISMATCH");
          }

          return normalizeLearnDetail(parsed);
        }
      );

      return res.json({ detail });
    } catch (err) {
      return sendMappedServerError(res, err);
    }
  });

  app.post("/api/recommend", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const place = typeof body?.place === "string" ? body.place.trim().slice(0, 80) : "";
      const careTime =
        typeof body?.careTime === "string" ? body.careTime.trim().slice(0, 80) : "";
      const purpose =
        typeof body?.purpose === "string" ? body.purpose.trim().slice(0, 80) : "";
      const language = resolveLanguage(body?.language);

      if (!place || !careTime || !purpose) {
        return res.status(400).json({
          error: "INVALID_INPUT",
          message: "Pilihan tempat, waktu merawat, dan tujuan harus lengkap.",
        });
      }

      const ai = getAiClient();
      const prompt = `Pilihan pengguna di Indonesia:
- Tempat menanam: ${place}
- Waktu merawat yang tersedia: ${careTime}
- Tujuan menanam: ${purpose}

Berikan tepat 4 rekomendasi tanaman yang mudah didapat di Indonesia dan paling cocok dengan kondisi tersebut sesuai schema JSON.`;

      const items = await executeWithRetryAndFallback(
        "/api/recommend",
        async (model, signal) => {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              abortSignal: signal,
              systemInstruction: `Kamu adalah Dokter Tanaman di Indonesia. Rekomendasikan tanaman yang cocok dengan iklim tropis Indonesia, mudah dirawat sesuai waktu pengguna, dan jelaskan dengan bahasa sehari-hari yang sederhana. Nilai field 'difficulty' tetap wajib salah satu dari 'Mudah', 'Sedang', atau 'Sulit'. ${getLanguageInstruction(
                language
              )}`,
              responseMimeType: "application/json",
              responseSchema: RECOMMEND_RESPONSE_SCHEMA,
              ...(model === PRIMARY_MODEL
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const rawText = (response.text ?? "").trim();
          if (!rawText) {
            throw new Error("EMPTY_RESPONSE");
          }

          const parsed: unknown = JSON.parse(rawText);
          const normalized = normalizeRecommendations(parsed);
          if (normalized.length === 0) {
            throw new Error("SCHEMA_MISMATCH");
          }
          return normalized;
        }
      );

      return res.json({ items });
    } catch (err) {
      return sendMappedServerError(res, err);
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Dokter Tanaman server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
