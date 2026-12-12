export interface PreparedImage {
  base64: string;
  mimeType: "image/jpeg";
  previewDataUrl: string;
  thumbnailDataUrl: string;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal membaca foto."));
    img.src = src;
  });
}

function drawResizedJpeg(
  img: HTMLImageElement,
  maxSide: number,
  quality: number
): string {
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

  return canvas.toDataURL("image/jpeg", quality);
}

export async function preparePlantImage(file: File): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const previewDataUrl = drawResizedJpeg(img, 1024, 0.85);
    const thumbnailDataUrl = drawResizedJpeg(img, 200, 0.7);
    const commaIndex = previewDataUrl.indexOf(",");
    const base64 = commaIndex >= 0 ? previewDataUrl.slice(commaIndex + 1) : previewDataUrl;

    return {
      base64,
      mimeType: "image/jpeg",
      previewDataUrl,
      thumbnailDataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
