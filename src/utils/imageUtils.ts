import { getTranslations } from "../i18n/translations";
import type { AppLanguage, PlantDiagnosis } from "../types/plant";

export interface PreparedImage {
  base64: string;
  mimeType: "image/jpeg";
  previewDataUrl: string;
  thumbnailDataUrl: string;
  isDark: boolean;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal membaca foto."));
    img.src = src;
  });
}

function drawResizedJpeg(
  img: HTMLImageElement,
  maxSide: number,
  quality: number,
  computeBrightness: boolean = false
): { dataUrl: string; avgBrightness: number } {
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error("Dimensi foto tidak valid.");
  }

  const longest = Math.max(srcWidth, srcHeight);
  const scale = longest > maxSide ? maxSide / longest : 1;
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Kanvas tidak tersedia.");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let avgBrightness = 140;
  if (computeBrightness) {
    try {
      const { data } = ctx.getImageData(0, 0, targetWidth, targetHeight);
      let sum = 0;
      let count = 0;
      // Sample every 16th pixel for fast brightness calculation
      for (let i = 0; i < data.length; i += 64) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        sum += 0.299 * r + 0.587 * g + 0.114 * b;
        count++;
      }
      if (count > 0) {
        avgBrightness = sum / count;
      }
    } catch {
      avgBrightness = 140;
    }
  }

  return {
    dataUrl: canvas.toDataURL("image/jpeg", quality),
    avgBrightness,
  };
}

export async function preparePlantImage(file: File): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const preview = drawResizedJpeg(img, 1024, 0.85, false);
    const thumb = drawResizedJpeg(img, 200, 0.7, true);
    const commaIndex = preview.dataUrl.indexOf(",");
    const base64 =
      commaIndex >= 0 ? preview.dataUrl.slice(commaIndex + 1) : preview.dataUrl;

    return {
      base64,
      mimeType: "image/jpeg",
      previewDataUrl: preview.dataUrl,
      thumbnailDataUrl: thumb.dataUrl,
      isDark: thumb.avgBrightness < 68,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateShareCardPng(params: {
  diagnosis: PlantDiagnosis;
  imageUrl: string;
  appUrl: string;
  lang: AppLanguage;
}): Promise<Blob> {
  const { diagnosis, imageUrl, appUrl, lang } = params;
  const dict = getTranslations(lang);

  const W = 1080;
  const H = 1350; // 4:5 ratio
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia.");

  // Background
  ctx.fillStyle = "#F3F7F4";
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.fillStyle = "#059669";
  ctx.fillRect(0, 0, W, 128);

  // Logo icon badge
  drawRoundedRect(ctx, 56, 32, 64, 64, 18);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  // Vector leaf mark inside badge
  ctx.save();
  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(74, 80);
  ctx.quadraticCurveTo(74, 52, 102, 48);
  ctx.quadraticCurveTo(100, 74, 74, 80);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(74, 80);
  ctx.lineTo(93, 60);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 38px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(dict.brandName, 142, 78);

  // Plant image card
  const imgX = 56;
  const imgY = 164;
  const imgW = W - 112;
  const imgH = 420;
  ctx.save();
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 32);
  ctx.clip();
  ctx.fillStyle = "#E2E8F0";
  ctx.fillRect(imgX, imgY, imgW, imgH);
  if (imageUrl) {
    try {
      const img = await loadImageElement(imageUrl);
      const scale = Math.max(imgW / img.width, imgH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
    } catch {
      // fallback solid background
    }
  }
  ctx.restore();

  // Status + Plant Name Banner
  const statusColor =
    diagnosis.status === "sehat"
      ? "#059669"
      : diagnosis.status === "perhatian"
      ? "#F59E0B"
      : "#E11D48";
  const statusTextColor = diagnosis.status === "perhatian" ? "#0F172A" : "#FFFFFF";

  const cardY = 612;
  drawRoundedRect(ctx, 56, cardY, W - 112, 220, 32);
  ctx.fillStyle = statusColor;
  ctx.fill();

  ctx.fillStyle = statusTextColor;
  ctx.font = "bold 28px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(dict.result.statusLabels[diagnosis.status], 92, cardY + 56);

  ctx.font = "800 44px 'Plus Jakarta Sans', sans-serif";
  const nameLines = wrapTextLines(ctx, diagnosis.plantName || "Tanaman", W - 184, 1);
  ctx.fillText(nameLines[0] || "Tanaman", 92, cardY + 118);

  if (diagnosis.status !== "sehat" && diagnosis.problem) {
    ctx.font = "600 30px 'Plus Jakarta Sans', sans-serif";
    const probLines = wrapTextLines(ctx, diagnosis.problem, W - 184, 1);
    ctx.fillText(probLines[0] || "", 92, cardY + 174);
  } else if (diagnosis.latinName) {
    ctx.font = "italic 28px Georgia, serif";
    ctx.fillText(diagnosis.latinName, 92, cardY + 172);
  }

  // White steps card
  const stepsY = 860;
  drawRoundedRect(ctx, 56, stepsY, W - 112, 370, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 32px 'Plus Jakarta Sans', sans-serif";
  const stepsHeading =
    diagnosis.status === "sehat"
      ? dict.result.stepsTitleHealthy
      : dict.result.stepsTitleProblem;
  ctx.fillText(stepsHeading, 92, stepsY + 58);

  ctx.font = "500 26px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "#334155";
  let cursorY = stepsY + 112;
  for (let i = 0; i < Math.min(3, diagnosis.todaySteps.length); i++) {
    const stepText = `${i + 1}. ${diagnosis.todaySteps[i]}`;
    const wrapped = wrapTextLines(ctx, stepText, W - 184, 2);
    for (const line of wrapped) {
      ctx.fillText(line, 92, cursorY);
      cursorY += 36;
    }
    cursorY += 12;
  }

  // Footer URL
  ctx.fillStyle = "#475569";
  ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
  const cleanUrl = appUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  ctx.fillText(`${dict.result.shareCardUrlPrefix} ${cleanUrl}`, 56, H - 46);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Gagal membuat gambar kartu."));
    }, "image/png");
  });
}
