import crypto from "crypto";
import type { UserRole } from "@/lib/types";

export interface LocalAccount {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface SessionPayload {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  exp: number;
}

const SESSION_SECRET =
  process.env.AUTH_SECRET || "eduflow-local-dev-secret-change-in-production";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// In-memory store for local/demo mode (persists per server process)
const globalForAuth = globalThis as unknown as {
  eduflowAccounts?: Map<string, LocalAccount>;
};

function getAccountStore(): Map<string, LocalAccount> {
  if (!globalForAuth.eduflowAccounts) {
    const store = new Map<string, LocalAccount>();

    const adminEmail = (process.env.ADMIN_EMAIL || "admin@eduflow.id").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "AdminEduFlow2026";

    store.set(adminEmail, {
      id: "admin-1",
      email: adminEmail,
      fullName: "Administrator EduFlow",
      passwordHash: hashPassword(adminPassword),
      role: "admin",
      createdAt: new Date().toISOString(),
    });

    store.set("mahasiswa@eduflow.id", {
      id: "user-1",
      email: "mahasiswa@eduflow.id",
      fullName: "Mahasiswa Demo",
      passwordHash: hashPassword("Mahasiswa2026!"),
      role: "user",
      createdAt: new Date().toISOString(),
    });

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
  if (account.passwordHash !== hashPassword(password)) return null;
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
  return { account: newAccount };
}

export function listLocalAccounts(): Array<Omit<LocalAccount, "passwordHash">> {
  const store = getAccountStore();
  return Array.from(store.values()).map(({ passwordHash: _pw, ...rest }) => rest);
}

export function updateLocalAccountRole(
  email: string,
  role: UserRole
): Omit<LocalAccount, "passwordHash"> | null {
  const store = getAccountStore();
  const account = store.get(email.toLowerCase());
  if (!account) return null;
  account.role = role;
  const { passwordHash: _pw, ...rest } = account;
  return rest;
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
