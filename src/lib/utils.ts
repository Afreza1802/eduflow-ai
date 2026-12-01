import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  format,
  formatDistanceToNow,
  isValid,
  parse,
  parseISO,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";

/**
 * Menggabungkan class name Tailwind CSS secara aman dan menyelesaikan konflik class.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Mengonversi input tanggal menjadi objek Date yang valid, atau null jika tidak valid.
 */
function toValidDate(date: Date | string | number | null | undefined): Date | null {
  if (date === null || date === undefined || date === "") {
    return null;
  }

  if (date instanceof Date) {
    return isValid(date) ? date : null;
  }

  if (typeof date === "number") {
    const parsed = new Date(date);
    return isValid(parsed) ? parsed : null;
  }

  const trimmed = date.trim();
  if (!trimmed) {
    return null;
  }

  const isoParsed = parseISO(trimmed);
  if (isValid(isoParsed)) {
    return isoParsed;
  }

  const fallback = new Date(trimmed);
  return isValid(fallback) ? fallback : null;
}

/**
 * Memformat tanggal ke dalam format Bahasa Indonesia menggunakan date-fns.
 * Default: "dd MMMM yyyy" (contoh: "30 November 2026").
 */
export function formatDate(
  date: Date | string | number | null | undefined,
  pattern = "dd MMMM yyyy"
): string {
  const parsed = toValidDate(date);
  if (!parsed) {
    return "-";
  }

  return format(parsed, pattern, { locale: idLocale });
}

/**
 * Memformat waktu dari objek Date, ISO string, atau string "HH:mm" / "HH:mm:ss"
 * ke dalam format waktu Indonesia (contoh: "08:30" atau "08:30 WIB").
 */
export function formatTime(
  time: Date | string | number | null | undefined,
  options: { pattern?: string; includeZoneSuffix?: boolean } = {}
): string {
  const { pattern = "HH:mm", includeZoneSuffix = false } = options;

  if (time === null || time === undefined || time === "") {
    return "-";
  }

  let parsed: Date | null = null;

  if (typeof time === "string") {
    const trimmed = time.trim();
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(trimmed)) {
      const timeFormat = trimmed.length === 8 ? "HH:mm:ss" : "HH:mm";
      const parsedTime = parse(trimmed, timeFormat, new Date());
      if (isValid(parsedTime)) {
        parsed = parsedTime;
      }
    }
  }

  if (!parsed) {
    parsed = toValidDate(time);
  }

  if (!parsed) {
    return "-";
  }

  const formatted = format(parsed, pattern, { locale: idLocale });
  return includeZoneSuffix ? `${formatted} WIB` : formatted;
}

/**
 * Memformat selisih waktu relatif ke Bahasa Indonesia (contoh: "5 menit yang lalu").
 */
export function formatRelativeTime(
  date: Date | string | number | null | undefined,
  options: { addSuffix?: boolean } = {}
): string {
  const { addSuffix = true } = options;
  const parsed = toValidDate(date);

  if (!parsed) {
    return "-";
  }

  return formatDistanceToNow(parsed, {
    addSuffix,
    locale: idLocale,
  });
}

/**
 * Menghasilkan inisial nama untuk komponen avatar (maksimal 2 karakter).
 */
export function getInitials(
  name: string | null | undefined,
  fallback = "EF"
): string {
  if (!name) {
    return fallback;
  }

  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (parts.length === 0) {
    return fallback;
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const first = parts[0].charAt(0);
  const last = parts[parts.length - 1].charAt(0);
  return `${first}${last}`.toUpperCase();
}

/**
 * Menghasilkan ID unik untuk entitas lokal maupun sementara.
 */
export function generateId(prefix?: string): string {
  let uuid: string;

  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    uuid = globalThis.crypto.randomUUID();
  } else {
    const randomPart = Math.random().toString(36).substring(2, 10);
    const timePart = Date.now().toString(36);
    uuid = `${timePart}-${randomPart}`;
  }

  return prefix ? `${prefix}_${uuid}` : uuid;
}

/**
 * Memotong teks agar tidak melebihi batas panjang karakter yang ditentukan.
 */
export function truncateText(
  text: string | null | undefined,
  maxLength = 100,
  ellipsis = "..."
): string {
  if (!text) {
    return "";
  }

  const normalized = text.trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }

  if (maxLength <= ellipsis.length) {
    return ellipsis.slice(0, maxLength);
  }

  const sliceLength = maxLength - ellipsis.length;
  const sliced = normalized.slice(0, sliceLength);
  const lastSpaceIndex = sliced.lastIndexOf(" ");

  const cleanSlice =
    lastSpaceIndex > sliceLength * 0.6
      ? sliced.slice(0, lastSpaceIndex)
      : sliced;

  return `${cleanSlice.trimEnd()}${ellipsis}`;
}

/**
 * Memformat ukuran berkas dari byte menjadi satuan yang mudah dibaca.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"] as const;
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, exponent);

  return `${value >= 10 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
}
