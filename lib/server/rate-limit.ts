import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { NextResponse } from "next/server";
import {
  COOLDOWN_DURATION_MS,
  INACTIVE_COOLDOWN,
  type CooldownState,
} from "@/lib/cooldown";

export const SESSION_COOKIE_NAME = "sipen_sid";
export const COOLDOWN_COOKIE_NAME = "sipen_cv_cooldown";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const STORE_FILE_PATH = path.join(os.tmpdir(), "sipen-2026-cv-rate-limit.json");

interface CooldownRecord {
  uploadedAt: number;
  expiresAt: number;
  fileName: string;
}

interface SignedCookiePayload extends CooldownRecord {
  sid: string;
}

const globalForRateLimit = globalThis as unknown as {
  __sipenCooldownStore?: Map<string, CooldownRecord>;
  __sipenCooldownLoaded?: boolean;
};

function getCooldownDurationMs(): number {
  const customHours = Number(process.env.SIPEN_COOLDOWN_HOURS);
  if (Number.isFinite(customHours) && customHours > 0) {
    return Math.round(customHours * 60 * 60 * 1000);
  }
  return COOLDOWN_DURATION_MS;
}

function getSigningSecret(): string {
  if (process.env.SIPEN_SESSION_SECRET?.trim()) {
    return process.env.SIPEN_SESSION_SECRET.trim();
  }
  const seed = process.env.SIPEN_API_KEY?.trim() || "sipen-2026-default-secret";
  return crypto
    .createHash("sha256")
    .update(`${seed}::sipen-2026-cooldown-signing-v1`)
    .digest("hex");
}

function getStore(): Map<string, CooldownRecord> {
  if (!globalForRateLimit.__sipenCooldownStore) {
    globalForRateLimit.__sipenCooldownStore = new Map<string, CooldownRecord>();
  }

  if (!globalForRateLimit.__sipenCooldownLoaded) {
    globalForRateLimit.__sipenCooldownLoaded = true;
    try {
      if (fs.existsSync(STORE_FILE_PATH)) {
        const raw = fs.readFileSync(STORE_FILE_PATH, "utf-8");
        const parsed = JSON.parse(raw) as Record<string, CooldownRecord>;
        const now = Date.now();
        for (const [key, value] of Object.entries(parsed)) {
          if (
            value &&
            typeof value.expiresAt === "number" &&
            value.expiresAt > now &&
            typeof value.uploadedAt === "number"
          ) {
            globalForRateLimit.__sipenCooldownStore.set(key, {
              uploadedAt: value.uploadedAt,
              expiresAt: value.expiresAt,
              fileName:
                typeof value.fileName === "string" ? value.fileName : "CV",
            });
          }
        }
      }
    } catch {
      // Non-fatal on read-only/serverless environments; falls back to memory + signed HttpOnly cookie
    }
  }

  return globalForRateLimit.__sipenCooldownStore;
}

function persistStore(store: Map<string, CooldownRecord>): void {
  const now = Date.now();
  const serializable: Record<string, CooldownRecord> = {};

  for (const [key, record] of store.entries()) {
    if (record.expiresAt > now) {
      serializable[key] = record;
    } else {
      store.delete(key);
    }
  }

  try {
    fs.writeFileSync(STORE_FILE_PATH, JSON.stringify(serializable), "utf-8");
  } catch {
    // Non-fatal on read-only environments
  }
}

function parseCookies(cookieHeader: string | null): Map<string, string> {
  const cookies = new Map<string, string>();
  if (!cookieHeader) {
    return cookies;
  }

  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawValue = part.slice(idx + 1).trim();
    try {
      cookies.set(key, decodeURIComponent(rawValue));
    } catch {
      cookies.set(key, rawValue);
    }
  }
  return cookies;
}

function signPayload(payload: SignedCookiePayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

function verifySignedPayload(token: string): SignedCookiePayload | null {
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0 || dotIndex === token.length - 1) {
    return null;
  }

  const data = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf-8");
  const expectedBuf = Buffer.from(expectedSig, "utf-8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf-8")
    ) as Partial<SignedCookiePayload>;

    if (
      typeof parsed.sid !== "string" ||
      typeof parsed.uploadedAt !== "number" ||
      typeof parsed.expiresAt !== "number"
    ) {
      return null;
    }

    return {
      sid: parsed.sid,
      uploadedAt: parsed.uploadedAt,
      expiresAt: parsed.expiresAt,
      fileName: typeof parsed.fileName === "string" ? parsed.fileName : "CV",
    };
  } catch {
    return null;
  }
}

function getClientFingerprintKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "local";

  const userAgent = request.headers.get("user-agent")?.trim() || "unknown";

  const hash = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${ip}|${userAgent}`)
    .digest("hex")
    .slice(0, 32);

  return `fp:${hash}`;
}

function sanitizeSessionId(raw: string | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim();
  if (/^[a-zA-Z0-9_-]{16,64}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

function recordToState(record: CooldownRecord | null, now: number): CooldownState {
  if (!record || record.expiresAt <= now) {
    return INACTIVE_COOLDOWN;
  }

  return {
    active: true,
    uploadedAt: record.uploadedAt,
    expiresAt: record.expiresAt,
    remainingMs: Math.max(0, record.expiresAt - now),
    fileName: record.fileName,
  };
}

export interface CooldownCheckResult {
  state: CooldownState;
  sessionId: string;
  isNewSession: boolean;
  shouldSyncCookie: boolean;
  signedCookieValue: string | null;
}

export function checkUploadCooldown(request: Request): CooldownCheckResult {
  const now = Date.now();
  const cookies = parseCookies(request.headers.get("cookie"));
  const existingSid = sanitizeSessionId(cookies.get(SESSION_COOKIE_NAME));
  const sessionId = existingSid ?? crypto.randomUUID();
  const isNewSession = !existingSid;

  const store = getStore();
  const fpKey = getClientFingerprintKey(request);
  const sidKey = `sid:${sessionId}`;

  const rawCooldownCookie = cookies.get(COOLDOWN_COOKIE_NAME);
  const cookieRecord = rawCooldownCookie
    ? verifySignedPayload(rawCooldownCookie)
    : null;

  const sidRecord = store.get(sidKey) ?? null;
  const fpRecord = store.get(fpKey) ?? null;

  // Pick the active record with the latest expiration timestamp
  let activeRecord: CooldownRecord | null = null;
  for (const candidate of [cookieRecord, sidRecord, fpRecord]) {
    if (candidate && candidate.expiresAt > now) {
      if (!activeRecord || candidate.expiresAt > activeRecord.expiresAt) {
        activeRecord = {
          uploadedAt: candidate.uploadedAt,
          expiresAt: candidate.expiresAt,
          fileName: candidate.fileName,
        };
      }
    }
  }

  const state = recordToState(activeRecord, now);
  const shouldSyncCookie = Boolean(
    activeRecord && (!cookieRecord || cookieRecord.expiresAt < activeRecord.expiresAt)
  );
  const signedCookieValue =
    activeRecord && shouldSyncCookie
      ? signPayload({ ...activeRecord, sid: sessionId })
      : null;

  return {
    state,
    sessionId,
    isNewSession,
    shouldSyncCookie,
    signedCookieValue,
  };
}

export function recordUploadCooldown(
  request: Request,
  fileName: string,
  sessionId: string
): { state: CooldownState; signedCookieValue: string } {
  const now = Date.now();
  const durationMs = getCooldownDurationMs();
  const record: CooldownRecord = {
    uploadedAt: now,
    expiresAt: now + durationMs,
    fileName,
  };

  const store = getStore();
  const fpKey = getClientFingerprintKey(request);
  const sidKey = `sid:${sessionId}`;

  store.set(sidKey, record);
  store.set(fpKey, record);
  persistStore(store);

  const signedCookieValue = signPayload({ ...record, sid: sessionId });
  const state = recordToState(record, now);

  return { state, signedCookieValue };
}

export function attachCooldownCookies(
  response: NextResponse,
  options: {
    sessionId: string;
    setSessionCookie?: boolean;
    signedCooldownCookie?: string | null;
    remainingMs?: number;
  }
): NextResponse {
  const isProd = process.env.NODE_ENV === "production";

  if (options.setSessionCookie) {
    response.cookies.set(SESSION_COOKIE_NAME, options.sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  }

  if (options.signedCooldownCookie && options.remainingMs && options.remainingMs > 0) {
    response.cookies.set(COOLDOWN_COOKIE_NAME, options.signedCooldownCookie, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: Math.max(1, Math.ceil(options.remainingMs / 1000)),
    });
  }

  return response;
}
