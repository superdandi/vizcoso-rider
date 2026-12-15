import type { LogoAsset } from "@/types/rider";

const MAX_DIM = 320;
const MAX_BYTES = 180_000; // target

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo leer la imagen"));
    img.src = src;
  });
}

function canvasToDataURL(canvas: HTMLCanvasElement, mime: string, quality: number): string {
  return canvas.toDataURL(mime, quality);
}

function approxBytesFromDataUrl(dataUrl: string): number {
  // base64 length approximation
  const comma = dataUrl.indexOf(",");
  if (comma < 0) return dataUrl.length;
  const b64 = dataUrl.slice(comma + 1);
  return Math.floor((b64.length * 3) / 4);
}

export async function processLogoFile(file: File): Promise<LogoAsset> {
  if (!file.type.startsWith("image/")) throw new Error("El archivo debe ser una imagen.");
  if (file.size > 6 * 1024 * 1024) throw new Error("La imagen es demasiado grande (máx 6MB).");

  const src = await readFileAsDataURL(file);
  const img = await loadImage(src);

  const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la imagen (canvas).");
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  // Prefer PNG for transparency, but fall back to JPEG if too big
  const hasAlpha = file.type === "image/png" || file.type === "image/webp" || file.type === "image/svg+xml";
  let mime: LogoAsset["mime"] = hasAlpha ? "image/png" : "image/jpeg";
  let quality = 0.86;
  let dataUrl = canvasToDataURL(canvas, mime, quality);

  // If too big, try jpeg (no transparency) then reduce quality/size
  if (approxBytesFromDataUrl(dataUrl) > MAX_BYTES && mime === "image/png") {
    // flatten transparency to white for jpeg fallback
    const canvas2 = document.createElement("canvas");
    canvas2.width = width; canvas2.height = height;
    const ctx2 = canvas2.getContext("2d")!;
    ctx2.fillStyle = "#ffffff";
    ctx2.fillRect(0, 0, width, height);
    ctx2.drawImage(canvas, 0, 0);
    mime = "image/jpeg";
    dataUrl = canvasToDataURL(canvas2, mime, quality);
    if (approxBytesFromDataUrl(dataUrl) > MAX_BYTES) {
      quality = 0.72;
      dataUrl = canvasToDataURL(canvas2, mime, quality);
    }
  } else if (approxBytesFromDataUrl(dataUrl) > MAX_BYTES) {
    quality = 0.72;
    dataUrl = canvasToDataURL(canvas, mime, quality);
  }

  // Final guard: shrink further if still huge
  if (approxBytesFromDataUrl(dataUrl) > 260_000) {
    const smallW = Math.max(1, Math.round(width * 0.7));
    const smallH = Math.max(1, Math.round(height * 0.7));
    const c2 = document.createElement("canvas");
    c2.width = smallW; c2.height = smallH;
    const c2ctx = c2.getContext("2d")!;
    if (mime === "image/jpeg") { c2ctx.fillStyle = "#fff"; c2ctx.fillRect(0,0,smallW,smallH); }
    c2ctx.drawImage(img, 0, 0, smallW, smallH);
    dataUrl = canvasToDataURL(c2, mime, 0.7);
    return {
      dataUrl,
      name: file.name,
      mime,
      width: smallW,
      height: smallH,
      bytes: approxBytesFromDataUrl(dataUrl),
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    dataUrl,
    name: file.name,
    mime,
    width,
    height,
    bytes: approxBytesFromDataUrl(dataUrl),
    updatedAt: new Date().toISOString(),
  };
}
