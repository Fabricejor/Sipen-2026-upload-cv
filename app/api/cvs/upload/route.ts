import { NextResponse } from "next/server";
import { formatRemainingFrench } from "@/lib/cooldown";
import {
  DEFAULT_SOURCE_REF,
  MAX_FILE_SIZE_LABEL,
  validateCvFile,
} from "@/lib/cv-validation";
import { verifyCvMagicBytes } from "@/lib/server/cv-signature";
import {
  attachCooldownCookies,
  checkUploadCooldown,
  recordUploadCooldown,
} from "@/lib/server/rate-limit";

const DEFAULT_UPSTREAM_BASE = "http://35.205.147.66:8000";
const UPLOAD_TIMEOUT_MS = 120_000;

function resolveUpstreamUploadUrl(): string {
  const configured =
    process.env.SIPEN_API_URL?.trim() ||
    (process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
      ? process.env.NEXT_PUBLIC_API_URL.trim()
      : "") ||
    DEFAULT_UPSTREAM_BASE;

  const trimmed = configured.replace(/\/+$/, "");
  if (trimmed.endsWith("/api/v1/cvs/upload")) {
    return trimmed;
  }
  return `${trimmed}/api/v1/cvs/upload`;
}

function sanitizeFileName(name: string): string {
  const baseName = name.split(/[/\\]/).pop() ?? "cv.pdf";
  return baseName.replace(/[^\w.\-\s()]/g, "_").trim() || "cv.pdf";
}

function extractUpstreamErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const record = payload as Record<string, unknown>;
  if (typeof record.detail === "string" && record.detail.trim()) {
    return record.detail;
  }
  if (Array.isArray(record.detail) && record.detail.length > 0) {
    const first = record.detail[0] as Record<string, unknown>;
    if (typeof first?.msg === "string") {
      return first.msg;
    }
  }
  if (typeof record.message === "string" && record.message.trim()) {
    return record.message;
  }
  if (typeof record.error === "string" && record.error.trim()) {
    return record.error;
  }

  return fallback;
}

export async function GET(request: Request) {
  const check = checkUploadCooldown(request);

  const response = NextResponse.json(
    {
      cooldown: check.state,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );

  return attachCooldownCookies(response, {
    sessionId: check.sessionId,
    setSessionCookie: check.isNewSession,
    signedCooldownCookie: check.signedCookieValue,
    remainingMs: check.state.remainingMs,
  });
}

export async function POST(request: Request) {
  // 1. Enforce 6-hour rate limit & session cooldown before processing upload
  const cooldownCheck = checkUploadCooldown(request);
  if (cooldownCheck.state.active) {
    const remainingText = formatRemainingFrench(cooldownCheck.state.remainingMs);
    const rateLimitedResponse = NextResponse.json(
      {
        success: false,
        code: "RATE_LIMITED",
        error: `Vous avez déjà déposé un CV. Un seul envoi est autorisé toutes les 6 heures (temps restant : ${remainingText}).`,
        cooldown: cooldownCheck.state,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Retry-After": String(
            Math.ceil(cooldownCheck.state.remainingMs / 1000)
          ),
        },
      }
    );

    return attachCooldownCookies(rateLimitedResponse, {
      sessionId: cooldownCheck.sessionId,
      setSessionCookie: cooldownCheck.isNewSession,
      signedCooldownCookie: cooldownCheck.signedCookieValue,
      remainingMs: cooldownCheck.state.remainingMs,
    });
  }

  // 2. Parse multipart FormData
  let incomingFormData: FormData;

  try {
    incomingFormData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: `Impossible de lire le formulaire envoyé. Vérifiez que votre fichier ne dépasse pas ${MAX_FILE_SIZE_LABEL}.`,
      },
      { status: 400 }
    );
  }

  const cvFile = incomingFormData.get("cv_file");
  if (!(cvFile instanceof File)) {
    return NextResponse.json(
      {
        success: false,
        error: "Aucun fichier CV reçu. Veuillez sélectionner un fichier PDF, DOC ou DOCX.",
      },
      { status: 400 }
    );
  }

  // 3. Validate extension, MIME type, size, and binary file signature
  const validation = validateCvFile(cvFile);
  if (!validation.valid) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  const signatureCheck = await verifyCvMagicBytes(cvFile, validation.extension);
  if (!signatureCheck.valid) {
    return NextResponse.json(
      { success: false, error: signatureCheck.error },
      { status: 400 }
    );
  }

  const sourceRefInput = incomingFormData.get("source_ref");
  const sourceRef =
    typeof sourceRefInput === "string" && sourceRefInput.trim()
      ? sourceRefInput.trim()
      : process.env.SIPEN_SOURCE_REF?.trim() || DEFAULT_SOURCE_REF;

  const apiKey = process.env.SIPEN_API_KEY?.trim() || "dev-key-kiosque";
  const upstreamUrl = resolveUpstreamUploadUrl();
  const cleanFileName = sanitizeFileName(cvFile.name);

  const outboundFormData = new FormData();
  outboundFormData.append("cv_file", cvFile, cleanFileName);
  outboundFormData.append("source_ref", sourceRef);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method: "POST",
      headers: {
        "X-API-Key": apiKey,
      },
      body: outboundFormData,
      signal: controller.signal,
    });

    const contentType = upstreamResponse.headers.get("content-type") ?? "";
    const upstreamPayload: unknown = contentType.includes("application/json")
      ? await upstreamResponse.json().catch(() => null)
      : await upstreamResponse.text().catch(() => null);

    if (!upstreamResponse.ok) {
      const errorMessage = extractUpstreamErrorMessage(
        upstreamPayload,
        "Le serveur SIPEN n'a pas pu enregistrer votre CV pour le moment. Veuillez réessayer."
      );
      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
        },
        { status: upstreamResponse.status >= 400 ? upstreamResponse.status : 502 }
      );
    }

    // 4. Record 6-hour cooldown on session + fingerprint + signed HttpOnly cookie
    const recorded = recordUploadCooldown(
      request,
      cleanFileName,
      cooldownCheck.sessionId
    );

    const successResponse = NextResponse.json(
      {
        success: true,
        message: "Votre CV a été enregistré avec succès pour le SIPEN 2026.",
        source_ref: sourceRef,
        file_name: cleanFileName,
        cooldown: recorded.state,
        data: upstreamPayload,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );

    return attachCooldownCookies(successResponse, {
      sessionId: cooldownCheck.sessionId,
      setSessionCookie: true,
      signedCooldownCookie: recorded.signedCookieValue,
      remainingMs: recorded.state.remainingMs,
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";

    return NextResponse.json(
      {
        success: false,
        error: isTimeout
          ? "Le délai d'envoi a expiré. Vérifiez votre connexion internet et réessayez."
          : "Impossible de joindre le serveur de dépôt SIPEN 2026. Veuillez réessayer dans quelques instants.",
      },
      { status: isTimeout ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
