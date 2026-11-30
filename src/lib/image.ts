"use client";

function load(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file couldn't be opened as a photo. Try a JPG or PNG."));
    img.src = url;
  });
}

function toJpeg(img: HTMLImageElement, max: number, quality: number) {
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Shrinks a photo in the browser: one copy for the AI (stays well under upload limits), one small preview to save. */
export async function preparePhoto(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo (JPG, PNG or WebP). Videos aren't supported yet.");
  const img = await load(file);
  const forAi = toJpeg(img, 1400, 0.85);
  const preview = toJpeg(img, 420, 0.72);
  return { data: forAi.split(",")[1], mediaType: "image/jpeg" as const, preview };
}
