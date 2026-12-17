import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import { GATE0_DEFAULTS, UPLOAD_RULES } from "./config";
import { getSupabaseAdmin } from "./supabase/admin";

const IS_SERVERLESS_FS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const LOCAL_UPLOAD_DIR = IS_SERVERLESS_FS
  ? path.join(os.tmpdir(), "born-elite-uploads")
  : path.join(process.cwd(), ".data", "uploads");
const ALLOWED_DETECTED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

function getSigningSecret(): string {
  return (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.PAYSTACK_SECRET_KEY ||
    "born-elite-local-dev-signing-secret"
  );
}

/**
 * Validates file magic bytes (rejecting renamed .php/.svg/.html files),
 * strips EXIF/GPS metadata, compresses to WebP, and stores privately in
 * Supabase private bucket (`hairstyle-uploads`) or local `.data/uploads/`.
 */
export async function processAndStoreHairstylePhoto(file: File): Promise<{
  storagePath: string;
  byteSize: number;
  mimeType: string;
}> {
  if (file.size <= 0) {
    throw new Error("Uploaded image file is empty.");
  }
  if (file.size > GATE0_DEFAULTS.maxHairstyleUploadBytes) {
    throw new Error("Photo exceeds the 5 MB limit. Please pick a smaller image.");
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const detected = await fileTypeFromBuffer(inputBuffer);

  if (!detected || !ALLOWED_DETECTED_MIMES.has(detected.mime)) {
    throw new Error(
      "Unsupported file signature. Please upload a real JPG, PNG, WebP, or iPhone photo."
    );
  }

  // Re-encode with sharp: automatically rotates per orientation, then drops ALL EXIF/GPS metadata.
  let optimized: Buffer;
  try {
    optimized = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new Error(
      "Could not process this image format on the server. Please export as JPG or PNG and try again."
    );
  }

  const objectName = `hairstyles/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.webp`;
  const admin = getSupabaseAdmin();

  if (admin) {
    try {
      const { error } = await admin.storage
        .from(UPLOAD_RULES.bucketName)
        .upload(objectName, optimized, {
          contentType: "image/webp",
          upsert: false,
        });

      if (!error) {
        return {
          storagePath: `supabase:${objectName}`,
          byteSize: optimized.length,
          mimeType: "image/webp",
        };
      }
    } catch {
      // Fall back to private temporary storage if bucket is not yet created
    }
  }

  // Local private storage fallback (never inside public/)
  const safeFileName = `${crypto.randomUUID()}.webp`;
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, safeFileName), optimized);

  return {
    storagePath: `local:${safeFileName}`,
    byteSize: optimized.length,
    mimeType: "image/webp",
  };
}

export async function createSignedPhotoUrl(
  storagePath: string | undefined,
  ttlSeconds = 300
): Promise<string | null> {
  if (!storagePath) return null;

  if (storagePath.startsWith("supabase:")) {
    const admin = getSupabaseAdmin();
    if (!admin) return null;
    const objectName = storagePath.slice("supabase:".length);
    const { data, error } = await admin.storage
      .from(UPLOAD_RULES.bucketName)
      .createSignedUrl(objectName, ttlSeconds);
    if (error || !data) return null;
    return data.signedUrl;
  }

  if (storagePath.startsWith("local:")) {
    const fileName = storagePath.slice("local:".length);
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
    const sig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(`${fileName}:${exp}`)
      .digest("hex");
    return `/api/uploads/hairstyle?file=${encodeURIComponent(fileName)}&exp=${exp}&sig=${sig}`;
  }

  return null;
}

export async function readSignedLocalPhoto(
  fileName: string,
  expStr: string,
  sig: string
): Promise<Buffer | null> {
  if (!/^[a-f0-9-]+\.webp$/i.test(fileName)) return null;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) > exp) {
    return null;
  }
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${fileName}:${exp}`)
    .digest("hex");

  const a = Buffer.from(expectedSig, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    return await fs.readFile(path.join(LOCAL_UPLOAD_DIR, fileName));
  } catch {
    return null;
  }
}
