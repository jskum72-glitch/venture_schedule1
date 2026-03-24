import { AppData } from "./types";

export function encodeData(obj: AppData): string {
  return btoa(encodeURIComponent(JSON.stringify(obj)));
}

export function decodeData(str: string): AppData | null {
  try {
    return JSON.parse(decodeURIComponent(atob(str)));
  } catch (e) {
    console.error("Failed to decode data:", e);
    return null;
  }
}

export function generateShareLink(data: AppData): string {
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?data=${encodeData(data)}`;
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
