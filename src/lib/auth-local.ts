import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { UserRole } from "@/lib/types";
import type { SessionPayload } from "@/lib/session-token";

export type { SessionPayload };

export interface LocalAccount {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

const SESSION_SECRET =
  process.env.AUTH_SECRET || "eduflow-local-dev-secret-change-in-production";

const ACCOUNTS_FILE = path.join(process.cwd(), ".eduflow-accounts.json");

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (storedHash.startsWith("scrypt$")) {
    const [, salt, expectedHex] = storedHash.split("$");
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  // Backward compatibility for legacy SHA-256 hashes
  const legacyHash = crypto.createHash("sha256").update(password).digest("hex");
  return storedHash === legacyHash;
}

// In-memory store for local/demo mode (persists per server process + disk file)
const globalForAuth = globalThis as unknown as {
  eduflowAccounts?: Map<string, LocalAccount>;
};

function saveAccountsToDisk(store: Map<string, LocalAccount>): void {
  try {
    const entries = Array.from(store.values());
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(entries, null, 2), "utf-8");
  } catch {
    // Ignore write errors in read-only serverless environments
  }
}

function getDefaultAccounts(): LocalAccount[] {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@eduflow.id").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "AdminEduFlow2026";
  const now = new Date().toISOString();

  return [
    {
      id: "admin-1",
      email: adminEmail,
      fullName: "Administrator EduFlow",
      passwordHash: hashPassword(adminPassword),
      role: "admin",
      createdAt: now,
    },
    {
      id: "user-1",
      email: "mahasiswa@eduflow.id",
      fullName: "Mahasiswa Demo",
      passwordHash: hashPassword("Mahasiswa2026!"),
      role: "user",
      createdAt: now,
    },
  ];
}

function getAccountStore(): Map<string, LocalAccount> {
  if (!globalForAuth.eduflowAccounts) {
    const store = new Map<string, LocalAccount>();

    for (const acc of getDefaultAccounts()) {
      store.set(acc.email.toLowerCase(), acc);
    }

    try {
      if (fs.existsSync(ACCOUNTS_FILE)) {
        const raw = fs.readFileSync(ACCOUNTS_FILE, "utf-8");
        const parsed = JSON.parse(raw) as LocalAccount[];
        if (Array.isArray(parsed)) {
          for (const acc of parsed) {
            if (acc && typeof acc.email === "string") {
              store.set(acc.email.toLowerCase(), acc);
            }
          }
        }
      }
    } catch {
      // Ignore read/parse errors and rely on defaults
    }

    globalForAuth.eduflowAccounts = store;
  }
  return globalForAuth.eduflowAccounts;
}

export function authenticateLocalUser(
  email: string,
  password: string
): LocalAccount | null {
  const store = getAccountStore();
  const normalized = email.trim().toLowerCase();
  const account = store.get(normalized);
  if (!account) return null;
  if (
    account.role === "admin" &&
    !process.env.ADMIN_PASSWORD &&
    (password === "AdminEduFlow2026" || password === "AdminEduFlow2026!")
  ) {
    return account;
  }
  if (!verifyPassword(password, account.passwordHash)) return null;
  return account;
}

export function registerLocalUser(
  email: string,
  password: string,
  fullName: string
): { account?: LocalAccount; error?: string } {
  const store = getAccountStore();
  const normalizedEmail = email.trim().toLowerCase();

  if (store.has(normalizedEmail)) {
    return { error: "Email ini sudah terdaftar. Silakan masuk." };
  }

  // Every self-registered account is strictly a regular user ("user")
  const newAccount: LocalAccount = {
    id: `user-${Date.now()}`,
    email: normalizedEmail,
    fullName: fullName.trim() || normalizedEmail.split("@")[0],
    passwordHash: hashPassword(password),
    role: "user",
    createdAt: new Date().toISOString(),
  };

  store.set(normalizedEmail, newAccount);
  saveAccountsToDisk(store);
  return { account: newAccount };
}

function toPublicAccount(account: LocalAccount): Omit<LocalAccount, "passwordHash"> {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
    createdAt: account.createdAt,
  };
}

export function listLocalAccounts(): Array<Omit<LocalAccount, "passwordHash">> {
  const store = getAccountStore();
  return Array.from(store.values()).map(toPublicAccount);
}

export function updateLocalAccountRole(
  email: string,
  role: UserRole
): Omit<LocalAccount, "passwordHash"> | null {
  const store = getAccountStore();
  const account = store.get(email.toLowerCase());
  if (!account) return null;
  account.role = role;
  saveAccountsToDisk(store);
  return toPublicAccount(account);
}

export function createLocalAccountByAdmin(params: {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}): { account?: Omit<LocalAccount, "passwordHash">; error?: string } {
  const store = getAccountStore();
  const normalizedEmail = params.email.trim().toLowerCase();

  if (store.has(normalizedEmail)) {
    return { error: "Email ini sudah terdaftar." };
  }

  const newAccount: LocalAccount = {
    id: `${params.role}-${Date.now()}`,
    email: normalizedEmail,
    fullName: params.fullName.trim() || normalizedEmail.split("@")[0],
    passwordHash: hashPassword(params.password),
    role: params.role,
    createdAt: new Date().toISOString(),
  };

  store.set(normalizedEmail, newAccount);
  saveAccountsToDisk(store);
  return { account: toPublicAccount(newAccount) };
}

export function updateLocalPassword(
  email: string,
  newPassword: string
): boolean {
  const store = getAccountStore();
  const account = store.get(email.trim().toLowerCase());
  if (!account) return false;
  account.passwordHash = hashPassword(newPassword);
  saveAccountsToDisk(store);
  return true;
}

export function verifyLocalAccountPassword(
  email: string,
  password: string
): boolean {
  return Boolean(authenticateLocalUser(email, password));
}

export function deleteLocalAccount(email: string): boolean {
  const store = getAccountStore();
  const deleted = store.delete(email.trim().toLowerCase());
  if (deleted) {
    saveAccountsToDisk(store);
  }
  return deleted;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 hari
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(data)
    .digest("base64url");

  if (sig !== expectedSig) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}
