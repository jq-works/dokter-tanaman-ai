import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_CHARS = 5_500_000; // ~4MB decoded limit

const DIAGNOSIS_SYSTEM_INSTRUCTION = `Kamu adalah Dokter Tanaman, ahli tanaman yang ramah untuk orang awam di Indonesia. Kenali tanaman apa pun dari foto (tanaman hias, sayur, buah, cabai, tomat, padi, pohon, sukulen, anggrek, dll.) dan nilai kesehatannya. Gunakan bahasa sehari-hari yang singkat dan jelas, tanpa istilah ilmiah kecuali nama Latin.
Aturan:
1. Jujur: jika ada gejala, jangan bilang sehat.
2. Hanya sebutkan gejala yang benar-benar terlihat di foto.
3. 'todaySteps' maksimal 3 langkah konkret yang bisa dilakukan hari ini. Utamakan bahan rumah tangga yang aman (sabun cuci piring encer, bawang putih, air, gunting bersih, dll.).
4. Jika memang perlu obat dari toko pertanian, sebutkan jenis bahan aktifnya (bukan merek) dan ingatkan memakai sarung tangan serta mengikuti aturan di label.
5. Jika foto buram, gelap, atau terlalu jauh, isi photoTip dengan saran singkat cara memotret ulang.
6. Jika gambar bukan tanaman, isPlant = false dan field lain boleh diisi kosong.
7. Sesuaikan saran dengan iklim tropis Indonesia.`;

const DIAGNOSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isPlant: {
      type: Type.BOOLEAN,
      description: "Benar jika gambar menampilkan tanaman, daun, batang, bunga, atau pohon.",
    },
    plantName: {
      type: Type.STRING,
      description: "Nama umum tanaman dalam bahasa Indonesia.",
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
  ],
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

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as Record<string, unknown>;
  const status = e.status ?? e.code;
  const message = typeof e.message === "string" ? e.message : "";
  return (
    status === 429 ||
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.toLowerCase().includes("quota")
  );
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
      const promptText = complaint
        ? `Periksa tanaman pada foto ini. Keluhan pemilik tanaman: "${complaint}". Berikan diagnosis lengkap sesuai schema JSON.`
        : "Periksa tanaman pada foto ini dan berikan diagnosis lengkap sesuai schema JSON.";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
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
          systemInstruction: DIAGNOSIS_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: DIAGNOSIS_RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        return res.status(502).json({
          error: "EMPTY_RESPONSE",
          message: "Ada gangguan, coba lagi ya.",
        });
      }

      const parsed = JSON.parse(rawText);
      return res.json({ diagnosis: parsed });
    } catch (err) {
      console.error("[/api/diagnose] Error:", err);
      if (isRateLimitError(err)) {
        return res.status(429).json({
          error: "RATE_LIMIT",
          message: "Dokter sedang ramai, coba lagi 1 menit lagi.",
        });
      }
      if (err instanceof Error && err.message === "MISSING_API_KEY") {
        return res.status(500).json({
          error: "SERVER_CONFIG",
          message: "Ada gangguan konfigurasi layanan, coba lagi ya.",
        });
      }
      return res.status(500).json({
        error: "SERVER_ERROR",
        message: "Ada gangguan, coba lagi ya.",
      });
    }
  });

  app.post("/api/ask", async (req, res) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      const question = typeof body?.question === "string" ? body.question.trim().slice(0, 300) : "";
      const diagnosis = body?.diagnosis as Record<string, unknown> | undefined;
      const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

      if (!question || !diagnosis || typeof diagnosis !== "object") {
        return res.status(400).json({
          error: "INVALID_INPUT",
          message: "Pertanyaan dan data diagnosis harus lengkap.",
        });
      }

      const ai = getAiClient();
      const contextSummary = [
        `Nama tanaman: ${String(diagnosis.plantName ?? "")} (${String(diagnosis.latinName ?? "")})`,
        `Status: ${String(diagnosis.status ?? "")}`,
        `Masalah: ${String(diagnosis.problem ?? "")}`,
        `Penjelasan: ${String(diagnosis.explanation ?? "")}`,
        `Langkah hari ini: ${Array.isArray(diagnosis.todaySteps) ? diagnosis.todaySteps.join("; ") : ""}`,
        `Bahan: ${Array.isArray(diagnosis.materials) ? diagnosis.materials.join(", ") : ""}`,
      ].join("\n");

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

      const prompt = [
        "Konteks diagnosis tanaman sebelumnya:",
        contextSummary,
        chatTranscript ? `\nPercakapan sebelumnya:\n${chatTranscript}` : "",
        `\nPertanyaan pemilik tanaman sekarang: "${question}"`,
      ]
        .filter(Boolean)
        .join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Kamu adalah Dokter Tanaman yang ramah untuk orang awam di Indonesia. Jawab pertanyaan lanjutan dengan bahasa sehari-hari yang mudah dipahami orang tua. Jawaban MAKSIMAL 3 kalimat singkat dan langsung ke inti, sesuai iklim tropis Indonesia, tanpa istilah ilmiah rumit.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = (response.text ?? "").trim();
      if (!answer) {
        return res.status(502).json({
          error: "EMPTY_RESPONSE",
          message: "Ada gangguan, coba lagi ya.",
        });
      }

      return res.json({ answer });
    } catch (err) {
      console.error("[/api/ask] Error:", err);
      if (isRateLimitError(err)) {
        return res.status(429).json({
          error: "RATE_LIMIT",
          message: "Dokter sedang ramai, coba lagi 1 menit lagi.",
        });
      }
      return res.status(500).json({
        error: "SERVER_ERROR",
        message: "Ada gangguan, coba lagi ya.",
      });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Dokter Tanaman server running on http://0.0.0.0:${port}`);
  });
}

startServer();
