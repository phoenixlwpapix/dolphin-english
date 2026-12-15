export const MAX_OCR_IMAGES = 5;
export const IMAGE_FILE_ACCEPT = "image/*,.heic,.heif,image/heic,image/heif";

const MAX_DIMENSION = 2048;
const COMPRESS_SIZE_THRESHOLD = 600 * 1024; // 600KB
const HEIC_JPEG_QUALITY = 0.88;
const CANVAS_JPEG_QUALITY = 0.84;

const HEIC_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

const HEIC_EXT_REGEX = /\.(heic|heif)$/i;
const COMMON_IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp)$/i;

export interface PreparedImage {
  id: string;
  file: File;
  previewUrl: string;
  originalName: string;
  wasHeicConverted: boolean;
}

export function isHeicFile(file: File): boolean {
  const mime = file.type?.trim().toLowerCase() ?? "";
  if (HEIC_MIME_TYPES.has(mime)) return true;
  return HEIC_EXT_REGEX.test(file.name);
}

export function isSupportedImageFile(file: File): boolean {
  const mime = file.type?.trim().toLowerCase() ?? "";
  if (mime.startsWith("image/")) return true;
  if (isHeicFile(file)) return true;
  return COMMON_IMAGE_EXT_REGEX.test(file.name);
}

function toJpegFileName(originalName: string): string {
  const trimmed = originalName.trim() || "page";
  const withoutExt = trimmed.replace(/\.[^.]+$/, "");
  return `${withoutExt || "page"}.jpg`;
}

function createPreparedId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function decodeImageDimensionsAndDraw(
  blob: Blob,
): Promise<{ blob: Blob; convertedToJpeg: boolean }> {
  if (typeof document === "undefined") {
    return { blob, convertedToJpeg: false };
  }

  let bitmap: ImageBitmap | null = null;
  let tempUrl: string | null = null;

  try {
    let source: CanvasImageSource;
    let origWidth: number;
    let origHeight: number;

    if (typeof createImageBitmap === "function") {
      bitmap = await createImageBitmap(blob);
      source = bitmap;
      origWidth = bitmap.width;
      origHeight = bitmap.height;
    } else {
      tempUrl = URL.createObjectURL(blob);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Image decode failed"));
        el.src = tempUrl as string;
      });
      source = img;
      origWidth = img.naturalWidth || img.width;
      origHeight = img.naturalHeight || img.height;
    }

    if (origWidth <= 0 || origHeight <= 0) {
      return { blob, convertedToJpeg: false };
    }

    const longestEdge = Math.max(origWidth, origHeight);
    const needsResize = longestEdge > MAX_DIMENSION;
    const needsCompression =
      needsResize ||
      blob.size > COMPRESS_SIZE_THRESHOLD ||
      blob.type === "image/heic" ||
      blob.type === "image/heif";

    if (!needsCompression) {
      return { blob, convertedToJpeg: false };
    }

    const scale = needsResize ? MAX_DIMENSION / longestEdge : 1;
    const targetWidth = Math.max(1, Math.round(origWidth * scale));
    const targetHeight = Math.max(1, Math.round(origHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { blob, convertedToJpeg: false };
    }

    // White background prevents transparent PNGs from turning black in JPEG export
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const exported = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), "image/jpeg", CANVAS_JPEG_QUALITY);
    });

    if (!exported) {
      return { blob, convertedToJpeg: false };
    }

    // Keep the smaller result if no resize was required and original was already smaller
    if (!needsResize && exported.size >= blob.size && blob.type !== "image/heic" && blob.type !== "image/heif") {
      return { blob, convertedToJpeg: false };
    }

    return { blob: exported, convertedToJpeg: true };
  } catch {
    // Graceful fallback if Canvas or ImageBitmap decoding fails in the browser
    return { blob, convertedToJpeg: false };
  } finally {
    if (bitmap) {
      bitmap.close();
    }
    if (tempUrl) {
      URL.revokeObjectURL(tempUrl);
    }
  }
}

export async function prepareImageForOcr(file: File): Promise<PreparedImage> {
  const originalName = file.name || "image";
  let workingBlob: Blob = file;
  let wasHeicConverted = false;

  if (isHeicFile(file)) {
    const heic2any = (await import("heic2any")).default;
    try {
      const converted = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: HEIC_JPEG_QUALITY,
      });
      const firstBlob = Array.isArray(converted) ? converted[0] : converted;
      if (!firstBlob) {
        throw new Error("HEIC conversion produced no output");
      }
      workingBlob = firstBlob;
      wasHeicConverted = true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      // Safari/iOS occasionally hands a JPEG with a .heic extension; heic2any reports already browser readable
      if (!message.toLowerCase().includes("already browser readable")) {
        throw error;
      }
    }
  }

  const { blob: finalBlob, convertedToJpeg } =
    await decodeImageDimensionsAndDraw(workingBlob);

  const isJpegOutput = wasHeicConverted || convertedToJpeg;
  const finalName = isJpegOutput ? toJpegFileName(originalName) : originalName;
  const finalType = isJpegOutput
    ? "image/jpeg"
    : finalBlob.type || file.type || "image/jpeg";

  const finalFile =
    finalBlob instanceof File && !isJpegOutput
      ? finalBlob
      : new File([finalBlob], finalName, {
          type: finalType,
          lastModified: file.lastModified || Date.now(),
        });

  const previewUrl = URL.createObjectURL(finalFile);

  return {
    id: createPreparedId(),
    file: finalFile,
    previewUrl,
    originalName,
    wasHeicConverted,
  };
}
