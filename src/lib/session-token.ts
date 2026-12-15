import type { UserRole } from "@/lib/types";

export interface SessionPayload {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  exp: number;
}

const SESSION_SECRET =
  process.env.AUTH_SECRET || "eduflow-local-dev-secret-change-in-production";

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + "=".repeat(padLen);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlDecodeUtf8(base64Url: string): string {
  const bytes = base64UrlToUint8Array(base64Url);
  return new TextDecoder().decode(bytes);
}

/**
 * Verifies an `eduflow_session` HMAC-SHA256 token using Web Crypto API
 * so it works in both Edge Runtime (middleware) and Node.js Runtime.
 */
export async function verifySessionTokenEdge(
  token?: string | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, sig] = parts;
  if (!data || !sig) return null;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(SESSION_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const sigBytes = base64UrlToUint8Array(sig);
    const dataBytes = encoder.encode(data);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      dataBytes
    );

    if (!isValid) return null;

    const parsed = JSON.parse(base64UrlDecodeUtf8(data)) as SessionPayload;
    if (!parsed || typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
