import apiClient from "../api/client";

export const LOCAL_NO_IMAGE = "/images/ui/no-image.svg";
export const LOCAL_NO_AVATAR = "/images/ui/no-avatar.svg";

export function formatETB(amount) {
  return `ETB ${Number(amount || 0).toLocaleString()}`;
}

export function getRatingLabel(rating) {
  if (rating >= 4.5) return "Exceptional";
  if (rating >= 4.0) return "Excellent";
  if (rating >= 3.0) return "Very Good";
  return "Good";
}

function isUsableUrl(url) {
  if (!url || typeof url !== "string") return false;
  if (url.includes("cf.bstatic.com")) return false;
  return url.startsWith("/images/") || url.startsWith("http");
}

export function getUniqueLocalPhoto(seed = "", index = 0, usedSet = null) {
  void seed;
  void index;
  void usedSet;
  return LOCAL_NO_IMAGE;
}

export function pickCardImage(item, index = 0, usedSet = null) {
  const sourceImages = item?.images || item?.photos || [];
  const validPhotos = sourceImages
    .map((image) => (typeof image === "string" ? image : image?.url))
    .filter(isUsableUrl);
  for (const photo of validPhotos) {
    if (!usedSet || !usedSet.has(photo)) {
      if (usedSet) usedSet.add(photo);
      return photo;
    }
  }
  void index;
  return LOCAL_NO_IMAGE;
}

export function getHotelGallery(hotel, fallbackId = "") {
  const sourceImages = hotel?.images || hotel?.photos || [];
  const valid = sourceImages
    .map((image) => (typeof image === "string" ? image : image?.url))
    .filter(isUsableUrl);
  const unique = Array.from(new Set(valid));
  void fallbackId;
  return unique.length > 0 ? unique : [LOCAL_NO_IMAGE];
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export async function uploadLocalImages(fileList) {
  const files = Array.from(fileList || []).filter(Boolean);
  if (files.length === 0) return [];
  const payloads = await Promise.all(
    files.map(async (f) => ({
      name: f.name,
      dataUrl: await fileToDataUrl(f),
    }))
  );
  const res = await apiClient.post("/admin/upload", { files: payloads });
  return res.data?.urls || (res.data?.url ? [res.data.url] : []);
}
