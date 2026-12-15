import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { GEMINI_MODEL } from "@/lib/constants";

export const maxDuration = 60;

const MAX_OCR_IMAGES = 5;
const MAX_SINGLE_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB per image
const MAX_TOTAL_IMAGE_BYTES = 20 * 1024 * 1024; // 20MB total

const EXTENSION_TO_MIME: Record<string, string> = {
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
};

function detectMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }

  // WEBP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  // GIF: GIF87a / GIF89a
  const gifHeader = buf.toString("ascii", 0, 6);
  if (gifHeader === "GIF87a" || gifHeader === "GIF89a") {
    return "image/gif";
  }

  // BMP: BM
  if (buf[0] === 0x42 && buf[1] === 0x4d) {
    return "image/bmp";
  }

  // ISO BMFF / HEIC / HEIF: ....ftyp<brand>
  if (buf.toString("ascii", 4, 8) === "ftyp") {
    const brand = buf.toString("ascii", 8, 12).toLowerCase();
    if (
      brand === "heic" ||
      brand === "heix" ||
      brand === "hevc" ||
      brand === "hevx" ||
      brand === "heim" ||
      brand === "heis"
    ) {
      return "image/heic";
    }
    if (brand === "mif1" || brand === "msf1" || brand === "heif") {
      return "image/heif";
    }
  }

  return null;
}

function detectMimeFromFilename(filename: string): string | null {
  const lower = filename.trim().toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  if (dotIdx === -1) return null;
  const ext = lower.slice(dotIdx);
  return EXTENSION_TO_MIME[ext] ?? null;
}

function resolveImageMimeType(file: File, buf: Buffer): string {
  // 1. Magic bytes are the most reliable source (prevents mislabeling HEIC as PNG/octet-stream)
  const fromMagic = detectMimeFromMagicBytes(buf);
  if (fromMagic) return fromMagic;

  // 2. Explicit browser-provided MIME if non-empty and not generic octet-stream
  const declared = file.type?.trim().toLowerCase();
  if (
    declared &&
    declared !== "application/octet-stream" &&
    declared.startsWith("image/")
  ) {
    return declared;
  }

  // 3. Filename extension fallback
  const fromExt = detectMimeFromFilename(file.name);
  if (fromExt) return fromExt;

  // 4. Safe fallback (JPEG is standard for camera photos)
  return "image/jpeg";
}

function buildOcrInstruction(pageCount: number): string {
  const multiPageRules =
    pageCount > 1
      ? `
MULTI-PAGE READING & STITCHING RULES (${pageCount} pages provided in exact reading order):
- Read all ${pageCount} pages strictly in order from Page 1 to Page ${pageCount}.
- Ignore page numbers, running headers, running footers, book/magazine titles repeated at page margins, and decorative markers.
- SEAMLESSLY STITCH any sentence or paragraph that is split across the bottom of one page and continues at the top of the next page: join broken sentences with a single space (and rejoin hyphenated line-break words like "won-\\nderful" -> "wonderful") so the result reads as one continuous, natural English article.
- Do NOT insert "Page 1", "Page 2", "---", or any page divider markers into the output.`
      : "";

  return `Extract the main English article text from the provided ${pageCount === 1 ? "image" : `${pageCount} ordered page images`}.

CRITICAL RULES:
- Output ONLY the extracted article text as clean plain text
- Do NOT use any Markdown formatting (no **, ##, *, _, backticks, etc.)
- Do NOT add commentary, headers, page labels, or explanations
- Preserve the original paragraph structure (separate paragraphs with a blank line)
- Ignore handwritten notes, scribbles, underlines, margin comments, page numbers, headers/footers, and non-article UI/navigation text
- Focus only on the printed main English article content${multiPageRules}
- If there is no English article text in the image(s), respond with exactly "NO_TEXT_FOUND"`;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const rawMulti = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File);

    let imageFiles: File[] = rawMulti;
    if (imageFiles.length === 0) {
      const single = formData.get("image");
      if (single instanceof File) {
        imageFiles = [single];
      }
    }

    if (imageFiles.length === 0) {
      return Response.json(
        { error: "No image provided. Please upload at least 1 image." },
        { status: 400 },
      );
    }

    if (imageFiles.length > MAX_OCR_IMAGES) {
      return Response.json(
        {
          error: `Too many images (maximum ${MAX_OCR_IMAGES} pages per upload).`,
        },
        { status: 400 },
      );
    }

    let totalBytes = 0;
    const preparedParts: Array<{
      index: number;
      dataUrl: string;
    }> = [];

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      if (file.size === 0) {
        return Response.json(
          { error: `Page ${i + 1} is empty. Please choose a valid image.` },
          { status: 400 },
        );
      }

      if (file.size > MAX_SINGLE_IMAGE_BYTES) {
        return Response.json(
          {
            error: `Page ${i + 1} is too large (maximum 10MB per image).`,
          },
          { status: 413 },
        );
      }

      totalBytes += file.size;
      if (totalBytes > MAX_TOTAL_IMAGE_BYTES) {
        return Response.json(
          {
            error: "Total image size is too large. Please upload fewer or smaller images.",
          },
          { status: 413 },
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const mimeType = resolveImageMimeType(file, buffer);
      const base64 = buffer.toString("base64");

      preparedParts.push({
        index: i + 1,
        dataUrl: `data:${mimeType};base64,${base64}`,
      });
    }

    const totalPages = preparedParts.length;
    const contentParts: Array<
      { type: "text"; text: string } | { type: "image"; image: string }
    > = [];

    for (const part of preparedParts) {
      if (totalPages > 1) {
        contentParts.push({
          type: "text",
          text: `Page ${part.index} of ${totalPages}:`,
        });
      }
      contentParts.push({
        type: "image",
        image: part.dataUrl,
      });
    }

    contentParts.push({
      type: "text",
      text: buildOcrInstruction(totalPages),
    });

    const { text } = await generateText({
      model: google(GEMINI_MODEL),
      messages: [
        {
          role: "user",
          content: contentParts,
        },
      ],
    });

    const cleaned = text?.trim();
    if (!cleaned || cleaned === "NO_TEXT_FOUND") {
      return Response.json(
        { error: "No English article text found in the uploaded image(s)." },
        { status: 400 },
      );
    }

    return Response.json({
      text: cleaned,
      pageCount: totalPages,
    });
  } catch (error) {
    console.error("OCR error:", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("timed out") || message.includes("deadline")) {
      return Response.json(
        {
          error:
            "OCR timed out. Try uploading fewer pages or clearer images.",
        },
        { status: 504 },
      );
    }
    return Response.json(
      { error: error instanceof Error ? error.message : "OCR failed" },
      { status: 500 },
    );
  }
}
