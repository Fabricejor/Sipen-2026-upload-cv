import {
  COOLDOWN_STORAGE_KEY,
  INACTIVE_COOLDOWN,
  type CooldownState,
} from "@/lib/cooldown";
import { DEFAULT_SOURCE_REF } from "@/lib/cv-validation";

export interface UploadCvSuccess {
  success: true;
  message: string;
  fileName: string;
  sourceRef: string;
  cooldown?: CooldownState;
  data?: unknown;
}

export interface UploadCvOptions {
  sourceRef?: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

export class CvUploadError extends Error {
  status: number;
  code?: string;
  cooldown?: CooldownState;

  constructor(
    message: string,
    options: { status?: number; code?: string; cooldown?: CooldownState } = {}
  ) {
    super(message);
    this.name = "CvUploadError";
    this.status = options.status ?? 500;
    this.code = options.code;
    this.cooldown = options.cooldown;
  }
}

export const WHATSAPP_BOT_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim() || "https://wa.me/221784403939";

/**
 * Resolves the client upload endpoint.
 * Uses NEXT_PUBLIC_API_URL when configured as a relative proxy route (default: "/api/cvs/upload")
 * or as a full API base URL when NEXT_PUBLIC_DIRECT_UPLOAD="true".
 */
export function resolveClientUploadEndpoint(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const directMode = process.env.NEXT_PUBLIC_DIRECT_UPLOAD === "true";

  if (!configured) {
    return "/api/cvs/upload";
  }

  if (configured.startsWith("/")) {
    return configured;
  }

  if (directMode && /^https?:\/\//i.test(configured)) {
    const trimmed = configured.replace(/\/+$/, "");
    return trimmed.endsWith("/api/v1/cvs/upload")
      ? trimmed
      : `${trimmed}/api/v1/cvs/upload`;
  }

  return "/api/cvs/upload";
}

function isValidCooldownState(value: unknown): value is CooldownState {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.active === "boolean" && typeof record.remainingMs === "number";
}

export function readLocalCooldown(): CooldownState {
  if (typeof window === "undefined") {
    return INACTIVE_COOLDOWN;
  }

  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return INACTIVE_COOLDOWN;

    const parsed = JSON.parse(raw) as Partial<CooldownState>;
    const now = Date.now();

    if (
      typeof parsed.expiresAt === "number" &&
      parsed.expiresAt > now &&
      typeof parsed.uploadedAt === "number"
    ) {
      return {
        active: true,
        uploadedAt: parsed.uploadedAt,
        expiresAt: parsed.expiresAt,
        remainingMs: parsed.expiresAt - now,
        fileName: typeof parsed.fileName === "string" ? parsed.fileName : null,
      };
    }

    window.localStorage.removeItem(COOLDOWN_STORAGE_KEY);
  } catch {
    // Ignore storage quota / private mode restrictions
  }

  return INACTIVE_COOLDOWN;
}

export function saveLocalCooldown(state: CooldownState): void {
  if (typeof window === "undefined") return;
  try {
    if (state.active && state.expiresAt && state.expiresAt > Date.now()) {
      window.localStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(state));
    } else {
      window.localStorage.removeItem(COOLDOWN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export async function fetchServerCooldown(): Promise<CooldownState> {
  try {
    const response = await fetch(resolveClientUploadEndpoint(), {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    });

    if (!response.ok) {
      return readLocalCooldown();
    }

    const payload = (await response.json()) as { cooldown?: unknown };
    if (isValidCooldownState(payload.cooldown)) {
      if (payload.cooldown.active && payload.cooldown.expiresAt) {
        saveLocalCooldown(payload.cooldown);
        return payload.cooldown;
      }

      // If server says inactive, still respect unexpired local mirror if present only when server returned no cookie?
      // Authoritative server check: if server says inactive, check whether local storage expired or clear if server reset.
      const local = readLocalCooldown();
      if (local.active) {
        return local;
      }
      saveLocalCooldown(INACTIVE_COOLDOWN);
      return INACTIVE_COOLDOWN;
    }
  } catch {
    // Fallback cleanly to local mirror when offline
  }

  return readLocalCooldown();
}

function parseErrorPayload(raw: string, fallback: string): {
  message: string;
  code?: string;
  cooldown?: CooldownState;
} {
  if (!raw) {
    return { message: fallback };
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const message =
      (typeof parsed.error === "string" && parsed.error.trim()) ||
      (typeof parsed.detail === "string" && parsed.detail.trim()) ||
      (typeof parsed.message === "string" && parsed.message.trim()) ||
      fallback;

    const code = typeof parsed.code === "string" ? parsed.code : undefined;
    const cooldown = isValidCooldownState(parsed.cooldown)
      ? parsed.cooldown
      : undefined;

    return { message, code, cooldown };
  } catch {
    return { message: fallback };
  }
}

/**
 * Uploads the selected CV using FormData (fields: cv_file, source_ref) with live progress tracking.
 */
export function uploadCvFile(
  file: File,
  options: UploadCvOptions = {}
): Promise<UploadCvSuccess> {
  const { sourceRef = DEFAULT_SOURCE_REF, onProgress, signal } = options;
  const endpoint = resolveClientUploadEndpoint();

  const formData = new FormData();
  formData.append("cv_file", file);
  formData.append("source_ref", sourceRef);

  return new Promise<UploadCvSuccess>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);
    xhr.withCredentials = true;
    xhr.timeout = 125_000;

    const handleAbort = () => {
      xhr.abort();
      reject(new CvUploadError("L'envoi du CV a été annulé.", { status: 499 }));
    };

    if (signal) {
      if (signal.aborted) {
        reject(
          new CvUploadError("L'envoi du CV a été annulé.", { status: 499 })
        );
        return;
      }
      signal.addEventListener("abort", handleAbort, { once: true });
    }

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", handleAbort);
      }
    };

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.min(
          99,
          Math.round((event.loaded / event.total) * 100)
        );
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      cleanup();

      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        let parsed: Record<string, unknown> | null = null;
        try {
          parsed = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        } catch {
          parsed = null;
        }

        const cooldown = isValidCooldownState(parsed?.cooldown)
          ? parsed.cooldown
          : undefined;

        if (cooldown) {
          saveLocalCooldown(cooldown);
        }

        resolve({
          success: true,
          message:
            (typeof parsed?.message === "string" && parsed.message) ||
            "Votre CV a été envoyé avec succès.",
          fileName:
            (typeof parsed?.file_name === "string" && parsed.file_name) ||
            file.name,
          sourceRef,
          cooldown,
          data: parsed?.data ?? parsed,
        });
        return;
      }

      const fallbackMessage =
        xhr.status === 429
          ? "Vous avez déjà envoyé un CV. Un délai de 6 heures s'applique avant tout nouvel envoi."
          : xhr.status === 413
            ? "Le fichier envoyé est trop volumineux."
            : "Une erreur est survenue lors de l'envoi de votre CV. Veuillez réessayer.";

      const errorInfo = parseErrorPayload(xhr.responseText, fallbackMessage);
      if (errorInfo.cooldown?.active) {
        saveLocalCooldown(errorInfo.cooldown);
      }

      reject(
        new CvUploadError(errorInfo.message, {
          status: xhr.status,
          code: errorInfo.code,
          cooldown: errorInfo.cooldown,
        })
      );
    };

    xhr.onerror = () => {
      cleanup();
      reject(
        new CvUploadError(
          "Erreur réseau : impossible de communiquer avec le serveur d'envoi.",
          { status: 0 }
        )
      );
    };

    xhr.ontimeout = () => {
      cleanup();
      reject(
        new CvUploadError(
          "Le délai d'envoi a expiré. Vérifiez votre connexion internet et réessayez.",
          { status: 504 }
        )
      );
    };

    xhr.send(formData);
  });
}
