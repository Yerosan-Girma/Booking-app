import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { API_ROOT } from "../config/env.js";
import { AppError } from "../utils/appError.js";

const DATA_URL_IMAGE_PATTERN = /^data:image\/(png|jpeg|webp|gif);base64,([a-z\d+/=]+)$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function saveBase64Images(files) {
  const uploadDirectory = path.join(API_ROOT, "public", "uploads");
  await mkdir(uploadDirectory, { recursive: true });

  const urls = [];
  for (const file of files) {
    const match = typeof file?.dataUrl === "string" ? DATA_URL_IMAGE_PATTERN.exec(file.dataUrl) : null;
    if (!match) {
      throw new AppError(400, "INVALID_IMAGE", "Only PNG, JPEG, WebP, and GIF images are accepted.");
    }

    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
      throw new AppError(413, "IMAGE_TOO_LARGE", "Each image must be smaller than 5 MB.");
    }

    const extension = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
    const filename = `${randomUUID()}.${extension}`;
    await writeFile(path.join(uploadDirectory, filename), bytes, { flag: "wx" });
    urls.push(`/uploads/${filename}`);
  }

  return urls;
}
